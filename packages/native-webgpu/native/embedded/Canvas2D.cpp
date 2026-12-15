#include <cmath>
#include <memory>
#include <array>
#include <cstring>
#include <numbers>
#include <limits>
#include <optional>
#include <unordered_map>
#include <vector>
#include <CoreText/CoreText.h>
#include <ImageIO/ImageIO.h>

#include "include/core/SkCanvas.h"
#include "include/core/SkColorSpace.h"
#include "include/core/SkFont.h"
#include "include/core/SkPaint.h"
#include "include/core/SkPixmap.h"
#include "include/core/SkRRect.h"
#include "include/core/SkPathBuilder.h"
#include "include/core/SkPathUtils.h"
#include "include/core/SkSurface.h"
#include "include/effects/SkDashPathEffect.h"
#include "include/effects/SkGradient.h"
#include "include/effects/SkColorMatrix.h"
#include "include/effects/SkColorMatrixFilter.h"
#include "include/effects/SkImageFilters.h"
#include "include/gpu/graphite/Image.h"
#include "include/utils/SkParsePath.h"
#include "include/utils/SkParse.h"
#include "include/ports/SkCFObject.h"
#include "include/ports/SkTypeface_mac.h"
#include "include/gpu/graphite/BackendTexture.h"
#include "include/gpu/graphite/Context.h"
#include "include/gpu/graphite/ContextOptions.h"
#include "include/gpu/graphite/Recorder.h"
#include "include/gpu/graphite/Recording.h"
#include "include/gpu/graphite/Surface.h"
#include "include/gpu/graphite/dawn/DawnBackendContext.h"
#include "include/gpu/graphite/dawn/DawnGraphiteTypes.h"
#include "src/dawn/native/Texture.h"
#include "src/dawn/node/binding/GPUDevice.h"
#include "src/dawn/node/binding/GPUTexture.h"
#include "src/dawn/node/interop/Core.h"

namespace {

std::shared_ptr<skgpu::graphite::Context> ContextForDevice(const wgpu::Device& device) {
  // Graphite caches pipelines and resources in its context. Share those caches
  // across canvases on the same device while keeping all access on the V8 owner.
  thread_local std::unordered_map<WGPUDevice,std::weak_ptr<skgpu::graphite::Context>> contexts;
  std::erase_if(contexts,[](const auto& item){return item.second.expired();});
  auto& entry=contexts[device.Get()];
  if (auto current=entry.lock()) return current;
  skgpu::graphite::DawnBackendContext backend;
  backend.fInstance=device.GetAdapter().GetInstance();
  backend.fDevice=device;
  backend.fQueue=device.GetQueue();
  std::shared_ptr<skgpu::graphite::Context> created=skgpu::graphite::ContextFactory::MakeDawn(backend,{});
  entry=created;
  return created;
}

class GraphiteCanvas final : public Napi::ObjectWrap<GraphiteCanvas> {
 public:
  static Napi::Function Define(Napi::Env env) {
    return DefineClass(env, "GraphiteCanvas", {
      InstanceMethod("fillRect", &GraphiteCanvas::FillRect),
      InstanceMethod("clearRect", &GraphiteCanvas::ClearRect),
      InstanceMethod("save", &GraphiteCanvas::Save),
      InstanceMethod("restore", &GraphiteCanvas::Restore),
      InstanceMethod("reset", &GraphiteCanvas::Reset),
      InstanceMethod("setTransform", &GraphiteCanvas::SetTransform),
      InstanceMethod("beginPath", &GraphiteCanvas::BeginPath),
      InstanceMethod("moveTo", &GraphiteCanvas::MoveTo),
      InstanceMethod("lineTo", &GraphiteCanvas::LineTo),
      InstanceMethod("quadraticCurveTo", &GraphiteCanvas::QuadraticCurveTo),
      InstanceMethod("bezierCurveTo", &GraphiteCanvas::BezierCurveTo),
      InstanceMethod("closePath", &GraphiteCanvas::ClosePath),
      InstanceMethod("ellipse", &GraphiteCanvas::Ellipse),
      InstanceMethod("roundRect", &GraphiteCanvas::RoundRect),
      InstanceMethod("arcTo", &GraphiteCanvas::ArcTo),
      InstanceMethod("svgPath", &GraphiteCanvas::SvgPath),
      InstanceMethod("pushPath", &GraphiteCanvas::PushPath),
      InstanceMethod("popPath", &GraphiteCanvas::PopPath),
      InstanceMethod("fill", &GraphiteCanvas::Fill),
      InstanceMethod("stroke", &GraphiteCanvas::Stroke),
      InstanceMethod("strokeRect", &GraphiteCanvas::StrokeRect),
      InstanceMethod("clip", &GraphiteCanvas::Clip),
      InstanceMethod("isPointInPath", &GraphiteCanvas::IsPointInPath),
      InstanceMethod("isPointInStroke", &GraphiteCanvas::IsPointInStroke),
      InstanceMethod("readPixels", &GraphiteCanvas::ReadPixels),
      InstanceMethod("writePixels", &GraphiteCanvas::WritePixels),
      InstanceMethod("drawImage", &GraphiteCanvas::DrawImage),
      StaticMethod("namedColor", &GraphiteCanvas::NamedColor),
      InstanceMethod("addFont", &GraphiteCanvas::AddFont),
      InstanceMethod("measureText", &GraphiteCanvas::MeasureText),
      InstanceMethod("drawText", &GraphiteCanvas::DrawText),
      StaticMethod("decodeImage", &GraphiteCanvas::DecodeImage),
      InstanceMethod("flush", &GraphiteCanvas::Flush),
      InstanceMethod("dispose", &GraphiteCanvas::Dispose),
    });
  }

  explicit GraphiteCanvas(const Napi::CallbackInfo& info) : Napi::ObjectWrap<GraphiteCanvas>(info) {
    auto env = info.Env();
    wgpu::interop::Interface<wgpu::interop::GPUDevice> wrappedDevice;
    wgpu::interop::Interface<wgpu::interop::GPUTexture> wrappedTexture;
    if ((info.Length() != 2 && info.Length() != 3) ||
        !wgpu::interop::FromJS(env, info[0], wrappedDevice) ||
        !wgpu::interop::FromJS(env, info[1], wrappedTexture)) {
      Error(env, "Expected a Dawn GPUDevice and GPUTexture");
      return;
    }

    const auto& device = wrappedDevice.As<wgpu::binding::GPUDevice>()->GetNativeDevice();
    const wgpu::Texture& texture = *wrappedTexture.As<wgpu::binding::GPUTexture>();
    const auto* nativeTexture = dawn::native::FromAPI(texture.Get());
    if (nativeTexture->GetDevice() != dawn::native::FromAPI(device.Get()) ||
        nativeTexture->IsError() || nativeTexture->IsDestroyed() ||
        texture.GetFormat() != wgpu::TextureFormat::RGBA8Unorm ||
        texture.GetDimension() != wgpu::TextureDimension::e2D ||
        texture.GetMipLevelCount() != 1 || texture.GetDepthOrArrayLayers() != 1 ||
        texture.GetSampleCount() != 1 ||
        !(texture.GetUsage() & wgpu::TextureUsage::RenderAttachment) ||
        !(texture.GetUsage() & wgpu::TextureUsage::TextureBinding)) {
      Error(env, "Expected a live, same-device RGBA8 texture with render and sampling usage");
      return;
    }

    context_ = ContextForDevice(device);
    if (context_) {
      recorder_ = context_->makeRecorder();
      if (recorder_) {
        surface_ = SkSurfaces::WrapBackendTexture(
            recorder_.get(), skgpu::graphite::BackendTextures::MakeDawn(texture.Get()),
            SkColorSpace::MakeSRGB(), nullptr);
        if (surface_) {
          device_ = device;
          texture_ = texture;
          // A live p5 surface may already contain submitted batches.
          if (info.Length() < 3 || !info[2].ToBoolean().Value())
            surface_->getCanvas()->clear(SK_ColorTRANSPARENT);
          return;
        }
      }
    }
    Error(env, "Graphite could not wrap the Dawn texture");
  }

 private:
  static Napi::Value DecodeImage(const Napi::CallbackInfo& info) {
    auto env=info.Env();
    if (!info[0].IsTypedArray()||info[0].As<Napi::TypedArray>().TypedArrayType()!=napi_uint8_array) {
      Error(env,"Expected encoded image bytes");
      return env.Undefined();
    }
    auto bytes=info[0].As<Napi::Uint8Array>();
    sk_cfp<CFDataRef> data(CFDataCreate(kCFAllocatorDefault,bytes.Data(),bytes.ElementLength()));
    sk_cfp<CGImageSourceRef> source(data?CGImageSourceCreateWithData(data.get(),nullptr):nullptr);
    sk_cfp<CGImageRef> image(source?CGImageSourceCreateImageAtIndex(source.get(),0,nullptr):nullptr);
    if (!image) {
      Error(env,"Could not decode image");
      return env.Undefined();
    }
    const size_t width=CGImageGetWidth(image.get()),height=CGImageGetHeight(image.get());
    if (!width||!height||width>8192||height>8192) {
      Error(env,"Decoded image dimensions exceed the Canvas limit");
      return env.Undefined();
    }
    auto pixels=Napi::Uint8Array::New(env,width*height*4);
    sk_cfp<CGColorSpaceRef> colorSpace(CGColorSpaceCreateWithName(kCGColorSpaceSRGB));
    sk_cfp<CGContextRef> context(CGBitmapContextCreate(pixels.Data(),width,height,8,width*4,colorSpace.get(),
        kCGImageAlphaPremultipliedLast|kCGBitmapByteOrder32Big));
    if (!context) {
      Error(env,"Could not allocate decoded image surface");
      return env.Undefined();
    }
    CGContextSetBlendMode(context.get(),kCGBlendModeCopy);
    CGContextDrawImage(context.get(),CGRectMake(0,0,width,height),image.get());
    auto result=Napi::Object::New(env);
    result.Set("width",static_cast<double>(width));
    result.Set("height",static_cast<double>(height));
    result.Set("bytes",pixels);
    return result;
  }

  static void Error(Napi::Env env, const char* message) {
    Napi::Error::New(env, message).ThrowAsJavaScriptException();
  }

  SkCanvas* Canvas() const { return surface_ ? surface_->getCanvas() : nullptr; }

  // Scope local fonts to the surface. Never install fonts into the process or OS.
  void AddFont(const Napi::CallbackInfo& info) {
    if (!info[0].IsString() || !info[1].IsTypedArray() ||
        info[1].As<Napi::TypedArray>().TypedArrayType() != napi_uint8_array) {
      Error(info.Env(), "Expected a family name and font bytes");
      return;
    }
    auto bytes = info[1].As<Napi::Uint8Array>();
    sk_cfp<CFDataRef> data(CFDataCreate(nullptr, bytes.Data(), bytes.ByteLength()));
    sk_cfp<CGDataProviderRef> provider(data ? CGDataProviderCreateWithCFData(data.get()) : nullptr);
    sk_cfp<CGFontRef> font(provider ? CGFontCreateWithDataProvider(provider.get()) : nullptr);
    if (!font) { Error(info.Env(), "Cannot decode canvas font"); return; }
    fonts_[info[0].As<Napi::String>().Utf8Value()] = std::move(font);
  }

  static Napi::Value NamedColor(const Napi::CallbackInfo& info) {
    if (!info[0].IsString()) return info.Env().Undefined();
    const auto name = info[0].As<Napi::String>().Utf8Value();
    SkColor color;
    const char* end = SkParse::FindColor(name.c_str(),&color);
    return end && !*end ? Napi::Number::New(info.Env(),color) : info.Env().Undefined();
  }

  template <size_t N>
  static bool ReadArray(const Napi::Value& value,std::array<float,N>& numbers) {
    if (!value.IsArray()) return false;
    const auto array=value.As<Napi::Array>();
    for (uint32_t i=0;i<N;++i) {
      auto item=array.Get(i);
      if (!item.IsNumber() || !std::isfinite(numbers[i]=item.As<Napi::Number>().FloatValue())) return false;
    }
    return true;
  }

  sk_sp<SkShader> Gradient(const Napi::Array& descriptor, SkCanvas* canvas) {
    auto kind=descriptor.Get(uint32_t{0});
    if (!kind.IsNumber()) return nullptr;
    const auto type=kind.As<Napi::Number>().Uint32Value();
    std::array<float,6> coordinates,m;
    if (!ReadArray(descriptor.Get(uint32_t{1}),coordinates) ||
        !ReadArray(descriptor.Get(uint32_t{2}),m)) return nullptr;
    auto stopValue=descriptor.Get(uint32_t{3});
    if (!stopValue.IsArray()) return nullptr;
    auto stops=stopValue.As<Napi::Array>();
    std::vector<SkColor4f> colors;
    std::vector<float> positions;
    for (uint32_t i=0;i+1<stops.Length();i+=2) {
      auto offset=stops.Get(i);
      auto color=stops.Get(i+1);
      if (!offset.IsNumber() || !color.IsNumber()) return nullptr;
      const float position=offset.As<Napi::Number>().FloatValue();
      if (!std::isfinite(position) || position<0 || position>1 ||
          (!positions.empty() && position<positions.back())) return nullptr;
      positions.push_back(position);
      colors.push_back(SkColor4f::FromColor(color.As<Napi::Number>().Uint32Value()));
    }
    if (colors.empty()) return nullptr;
    SkMatrix inverse;
    if (!canvas->getLocalToDeviceAs3x3().invert(&inverse)) return nullptr;
    auto local=SkMatrix::Concat(inverse,SkMatrix::MakeAll(m[0],m[2],m[4],m[1],m[3],m[5],0,0,1));
    SkGradient::Interpolation interpolation;
    interpolation.fInPremul=SkGradient::Interpolation::InPremul::kYes;
    const SkGradient gradient({{colors.data(),colors.size()},{positions.data(),positions.size()},
        SkTileMode::kClamp,SkColorSpace::MakeSRGB()},interpolation);
    const auto& v=coordinates;
    if (type==0) {
      if (v[0]==v[2] && v[1]==v[3]) return nullptr;
      const SkPoint points[]={{v[0],v[1]},{v[2],v[3]}};
      return SkShaders::LinearGradient(points,gradient,&local);
    }
    if (type==1) {
      if (v[2]<0 || v[5]<0 || (v[0]==v[3] && v[1]==v[4] && v[2]==v[5])) return nullptr;
      return SkShaders::TwoPointConicalGradient({v[0],v[1]},v[2],{v[3],v[4]},v[5],gradient,&local);
    }
    if (type==2) {
      local.preRotate(v[2]*(180/std::numbers::pi_v<float>),v[0],v[1]);
      return SkShaders::SweepGradient({v[0],v[1]},gradient,&local);
    }
    return nullptr;
  }

  sk_sp<SkImage> TextureImage(const Napi::Value& value,bool premultiplied,bool snapshotSelf) {
    wgpu::interop::Interface<wgpu::interop::GPUTexture> wrapped;
    if (!surface_ || !wgpu::interop::FromJS(value.Env(),value,wrapped)) return nullptr;
    const wgpu::Texture& input = *wrapped.As<wgpu::binding::GPUTexture>();
    const auto* native = dawn::native::FromAPI(input.Get());
    if (!native || native->GetDevice() != dawn::native::FromAPI(device_.Get()) ||
        native->IsError() || native->IsDestroyed() || input.GetSampleCount()!=1 ||
        input.GetMipLevelCount()!=1 || input.GetDepthOrArrayLayers()!=1 ||
        input.GetDimension()!=wgpu::TextureDimension::e2D ||
        !(input.GetUsage()&wgpu::TextureUsage::TextureBinding) ||
        (input.GetFormat()!=wgpu::TextureFormat::RGBA8Unorm && input.GetFormat()!=wgpu::TextureFormat::BGRA8Unorm)) {
      return nullptr;
    }
    auto source=snapshotSelf?SnapshotTexture(input):input;
    return source ? SkImages::WrapTexture(recorder_.get(),
        skgpu::graphite::BackendTextures::MakeDawn(source.Get()),
        premultiplied?kPremul_SkAlphaType:kUnpremul_SkAlphaType,SkColorSpace::MakeSRGB()) : nullptr;
  }

  sk_sp<SkShader> Pattern(const Napi::Array& descriptor,SkCanvas* canvas) {
    std::array<float,6> m;
    std::array<float,4> info;
    if (!ReadArray(descriptor.Get(uint32_t{2}),m) || !ReadArray(descriptor.Get(uint32_t{3}),info)) return nullptr;
    auto image=TextureImage(descriptor.Get(uint32_t{1}),info[0]!=0,false);
    SkMatrix inverse;
    if (!image || !canvas->getLocalToDeviceAs3x3().invert(&inverse)) return nullptr;
    const auto local=SkMatrix::Concat(inverse,SkMatrix::MakeAll(m[0],m[2],m[4],m[1],m[3],m[5],0,0,1));
    return image->makeShader(info[1]?SkTileMode::kRepeat:SkTileMode::kDecal,
        info[2]?SkTileMode::kRepeat:SkTileMode::kDecal,
        Sampling(info[3]),&local);
  }

  static SkSamplingOptions Sampling(float value) {
    if (value==2) return SkSamplingOptions(SkCubicResampler::Mitchell());
    return SkSamplingOptions(value==1?SkFilterMode::kLinear:SkFilterMode::kNearest);
  }

  bool SetPaint(SkPaint& paint,const Napi::Value& value,SkCanvas* canvas) {
    if (!value.IsArray()) return false;
    const auto descriptor=value.As<Napi::Array>();
    auto color=descriptor.Get(uint32_t{0});
    auto alpha=descriptor.Get(uint32_t{1});
    auto blend=descriptor.Get(uint32_t{2});
    if (!alpha.IsNumber() || !blend.IsNumber()) return false;
    const auto a=alpha.As<Napi::Number>().FloatValue();
    const auto mode=blend.As<Napi::Number>().Uint32Value();
    if (!std::isfinite(a) || a<0 || a>1 || mode>uint32_t(SkBlendMode::kLastMode)) return false;
    if (color.IsNumber()) {
      paint.setColor(color.As<Napi::Number>().Uint32Value());
      paint.setAlphaf(paint.getAlphaf()*a);
    } else if (color.IsArray()) {
      const auto source=color.As<Napi::Array>();
      auto kind=source.Get(uint32_t{0});
      auto shader=kind.IsNumber()&&kind.As<Napi::Number>().Int32Value()==3?
          Pattern(source,canvas):Gradient(source,canvas);
      if (!shader) return false;
      paint.setShader(std::move(shader));
      paint.setAlphaf(a);
    } else {
      return false;
    }
    paint.setBlendMode(static_cast<SkBlendMode>(mode));
    paint.setAntiAlias(true);
    SetEffects(paint,descriptor.Get(uint32_t{3}),canvas);
    return true;
  }

  static void SetEffects(SkPaint& paint,const Napi::Value& effects,SkCanvas* canvas) {
    if (!effects.IsArray()) return;
    auto description=effects.As<Napi::Array>();
    std::array<float,4> shadow;
    sk_sp<SkImageFilter> chain;
    if (ReadArray(description.Get(uint32_t{1}),shadow) && (shadow[0]!=0||shadow[1]!=0||shadow[2]>0)) {
      auto color=description.Get(uint32_t{2});
      if (color.IsNumber()) {
        auto argb=color.As<Napi::Number>().Uint32Value();
        if (SkColorGetA(argb)) {
          SkMatrix inverse;
          if (canvas->getLocalToDeviceAs3x3().invert(&inverse)) {
            const auto offset=inverse.mapVector({shadow[0],shadow[1]});
            const auto x=inverse.mapVector({shadow[2]*0.5f,0}).length();
            const auto y=inverse.mapVector({0,shadow[2]*0.5f}).length();
            chain=SkImageFilters::DropShadow(offset.x(),offset.y(),x,y,argb,nullptr);
          }
        }
      }
    }
    auto filters=description.Get(uint32_t{0});
    if (filters.IsArray()) {
      const auto list=filters.As<Napi::Array>();
      for (uint32_t i=0;i<list.Length();++i) {
        auto entry=list.Get(i);
        if (!entry.IsArray()) continue;
        const auto filter=entry.As<Napi::Array>();
        auto kind=filter.Get(uint32_t{0});
        auto settings=filter.Get(uint32_t{1});
        if (!kind.IsNumber()) continue;
        if (kind.As<Napi::Number>().Uint32Value()==0 && settings.IsNumber()) {
          auto sigma=settings.As<Napi::Number>().FloatValue();
          if (std::isfinite(sigma) && sigma>0) chain=SkImageFilters::Blur(sigma,sigma,std::move(chain));
        } else {
          std::array<float,20> matrix;
          if (ReadArray(settings,matrix)) {
            chain=SkImageFilters::ColorFilter(SkColorFilters::Matrix(matrix.data()),std::move(chain));
          }
        }
      }
    }
    if (chain)paint.setImageFilter(std::move(chain));
  }

  template<class Draw>
  static void CompositeDraw(SkCanvas* canvas,SkPaint paint,Draw&& draw) {
    auto mode=paint.getBlendMode_or(SkBlendMode::kSrcOver);
    if (paint.getImageFilter() || mode==SkBlendMode::kSrc || mode==SkBlendMode::kSrcIn || mode==SkBlendMode::kSrcOut ||
        mode==SkBlendMode::kDstIn || mode==SkBlendMode::kDstATop) {
      // These operations also affect destination pixels outside the source geometry.
      SkPaint layer;
      layer.setBlendMode(mode);
      layer.setImageFilter(paint.refImageFilter());
      canvas->saveLayer(nullptr,&layer);
      paint.setBlendMode(SkBlendMode::kSrcOver);
      paint.setImageFilter(nullptr);
      draw(paint);
      canvas->restore();
    } else {
      draw(paint);
    }
  }

  template <size_t N>
  static bool ReadCoordinates(const Napi::CallbackInfo& info, std::array<float, N>& numbers) {
    for (size_t i = 0; i < N; ++i) {
      if (!info[i].IsNumber() || !std::isfinite(numbers[i] = info[i].As<Napi::Number>().FloatValue())) {
        return false;
      }
    }
    return true;
  }

  bool Rect(const Napi::CallbackInfo& info, size_t argumentCount, SkRect& rect) const {
    if (!surface_) {
      Error(info.Env(), "Canvas is unavailable");
      return false;
    }
    if (info.Length() != argumentCount) {
      Error(info.Env(), "Invalid rectangle arguments");
      return false;
    }
    std::array<float, 4> numbers;
    if (!ReadCoordinates(info, numbers)) {
      return false;
    }
    rect = SkRect::MakeXYWH(numbers[0], numbers[1], numbers[2], numbers[3]);
    rect.sort();
    return true;
  }

  void FillRect(const Napi::CallbackInfo& info) {
    SkRect rect;
    if (!Rect(info, 5, rect)) return;
    SkPaint paint;
    auto* canvas=Canvas();
    if (SetPaint(paint,info[4],canvas)) {
      CompositeDraw(canvas,paint,[&](const SkPaint& ink){canvas->drawRect(rect,ink);});
    }
  }

  void ClearRect(const Napi::CallbackInfo& info) {
    SkRect rect;
    if (!Rect(info, 4, rect)) return;
    SkPaint paint;
    paint.setBlendMode(SkBlendMode::kClear);
    surface_->getCanvas()->drawRect(rect, paint);
  }

  void Save(const Napi::CallbackInfo&) {
    if (auto* canvas = Canvas()) canvas->save();
  }

  void Restore(const Napi::CallbackInfo&) {
    if (auto* canvas = Canvas()) canvas->restore();
  }

  void Reset(const Napi::CallbackInfo&) {
    if (auto* canvas=Canvas()) {
      canvas->restoreToCount(1);
      canvas->resetMatrix();
      canvas->clear(SK_ColorTRANSPARENT);
    }
    path_.reset();
    savedPaths_.clear();
  }

  void SetTransform(const Napi::CallbackInfo& info) {
    auto* canvas = Canvas();
    std::array<float, 6> m;
    if (canvas && ReadCoordinates(info, m)) {
      canvas->setMatrix(SkMatrix::MakeAll(m[0], m[2], m[4], m[1], m[3], m[5], 0, 0, 1));
    }
  }

  // The JS context pre-transforms the current path at construction time.
  // Paths stay in device coordinates across later transform changes.
  void BeginPath(const Napi::CallbackInfo&) { path_.reset(); }
  void MoveTo(const Napi::CallbackInfo& info) {
    std::array<float, 2> p;
    if (ReadCoordinates(info, p)) path_.moveTo(p[0], p[1]);
  }
  void LineTo(const Napi::CallbackInfo& info) {
    std::array<float, 2> p;
    if (!ReadCoordinates(info, p)) return;
    if (path_.isEmpty()) path_.moveTo(p[0], p[1]);
    else path_.lineTo(p[0], p[1]);
  }
  void QuadraticCurveTo(const Napi::CallbackInfo& info) {
    std::array<float, 4> p;
    if (!ReadCoordinates(info, p)) return;
    if (path_.isEmpty()) path_.moveTo(p[0], p[1]);
    path_.quadTo(p[0], p[1], p[2], p[3]);
  }
  void BezierCurveTo(const Napi::CallbackInfo& info) {
    std::array<float, 6> p;
    if (!ReadCoordinates(info, p)) return;
    if (path_.isEmpty()) path_.moveTo(p[0], p[1]);
    path_.cubicTo(p[0], p[1], p[2], p[3], p[4], p[5]);
  }
  void ClosePath(const Napi::CallbackInfo&) { path_.close(); }
  void PushPath(const Napi::CallbackInfo&) {
    savedPaths_.push_back(std::move(path_));
    path_ = SkPathBuilder();
  }
  void PopPath(const Napi::CallbackInfo&) {
    if (savedPaths_.empty()) return;
    path_ = std::move(savedPaths_.back());
    savedPaths_.pop_back();
  }

  void Ellipse(const Napi::CallbackInfo& info) {
    auto* canvas = Canvas();
    std::array<float, 7> v;
    if (!canvas || !ReadCoordinates(info, v)) return;
    constexpr float degrees = 180 / std::numbers::pi_v<float>;
    const auto bounds = SkRect::MakeLTRB(v[0]-v[2], v[1]-v[3], v[0]+v[2], v[1]+v[3]);
    auto matrix = canvas->getLocalToDeviceAs3x3();
    matrix.preRotate(v[4]*degrees, v[0], v[1]);
    const float start = v[5]*degrees;
    const float sweep = v[6]*degrees;
    SkPathBuilder arc;
    if (std::abs(sweep) >= 359.999f) {
      arc.arcTo(bounds, start, sweep/2, true);
      arc.arcTo(bounds, start+sweep/2, sweep/2, false);
    } else {
      arc.arcTo(bounds, start, sweep, true);
    }
    path_.addPath(arc.detach(), matrix, SkPath::kExtend_AddPathMode);
  }

  void RoundRect(const Napi::CallbackInfo& info) {
    auto* canvas=Canvas();
    std::array<float,12> values;
    if (!canvas || !ReadArray(info[0],values)) return;
    std::array<SkVector,4> radii;
    for (size_t i=0;i<radii.size();++i) radii[i]={values[4+2*i],values[5+2*i]};
    SkRRect rounded;
    rounded.setRectRadii(SkRect::MakeXYWH(values[0],values[1],values[2],values[3]),radii.data());
    SkPathBuilder builder;
    builder.addRRect(rounded,info[1].ToBoolean()?SkPathDirection::kCCW:SkPathDirection::kCW);
    path_.addPath(builder.detach(),canvas->getLocalToDeviceAs3x3());
  }

  void ArcTo(const Napi::CallbackInfo& info) {
    auto* canvas = Canvas();
    std::array<float, 5> v;
    if (!canvas || !ReadCoordinates(info, v)) return;
    auto matrix = canvas->getLocalToDeviceAs3x3();
    auto last = path_.getLastPt();
    if (!last) {
      path_.moveTo(matrix.mapPoint({v[0],v[1]}));
      return;
    }
    SkMatrix inverse;
    if (!matrix.invert(&inverse)) return;
    SkPathBuilder arc;
    arc.moveTo(inverse.mapPoint(*last));
    arc.arcTo({v[0],v[1]}, {v[2],v[3]}, v[4]);
    path_.addPath(arc.detach(), matrix, SkPath::kExtend_AddPathMode);
  }

  void SvgPath(const Napi::CallbackInfo& info) {
    auto* canvas = Canvas();
    if (!canvas || !info[0].IsString()) return;
    const auto value = info[0].As<Napi::String>().Utf8Value();
    if (auto path = SkParsePath::FromSVGString(value.c_str())) {
      path_.addPath(*path, canvas->getLocalToDeviceAs3x3());
    }
  }

  SkPath Path(bool evenOdd) {
    path_.setFillType(evenOdd ? SkPathFillType::kEvenOdd : SkPathFillType::kWinding);
    return path_.snapshot();
  }

  void Fill(const Napi::CallbackInfo& info) {
    auto* canvas = Canvas();
    if (!canvas) return;
    SkPaint paint;
    canvas->save();
    canvas->resetMatrix();
    if (SetPaint(paint,info[0],canvas)) {
      auto path=Path(info[1].ToBoolean());
      CompositeDraw(canvas,paint,[&](const SkPaint& ink){canvas->drawPath(path,ink);});
    }
    canvas->restore();
  }

  std::optional<SkPaint> StrokePaint(const Napi::Array& style,SkCanvas* canvas,bool hitTest=false) {
    SkPaint paint;
    std::array<float, 4> numbers;
    for (uint32_t i = 0; i < numbers.size(); ++i) {
      auto value = style.Get(i+1);
      if (!value.IsNumber() || !std::isfinite(numbers[i] = value.As<Napi::Number>().FloatValue())) return {};
    }
    auto dashValue = style.Get(uint32_t{5});
    auto offset = style.Get(uint32_t{6});
    if (!dashValue.IsTypedArray() || dashValue.As<Napi::TypedArray>().TypedArrayType() != napi_float32_array ||
        !offset.IsNumber() || numbers[0] <= 0 || numbers[1] < 0 || numbers[1] > 2 ||
        numbers[2] < 0 || numbers[2] > 2 || numbers[3] <= 0) return {};
    if (!hitTest && !SetPaint(paint,style.Get(uint32_t{0}),canvas)) return {};
    paint.setStyle(SkPaint::kStroke_Style);
    paint.setStrokeWidth(numbers[0]);
    paint.setStrokeCap(static_cast<SkPaint::Cap>(static_cast<int>(numbers[1])));
    paint.setStrokeJoin(static_cast<SkPaint::Join>(static_cast<int>(numbers[2])));
    paint.setStrokeMiter(numbers[3]);
    auto dash = dashValue.As<Napi::Float32Array>();
    if (dash.ElementLength() >= 2) {
      paint.setPathEffect(SkDashPathEffect::Make({dash.Data(),dash.ElementLength()},
          offset.As<Napi::Number>().FloatValue()));
    }
    return paint;
  }

  std::optional<SkPath> PathInCurrentSpace(SkCanvas* canvas) const {
    SkMatrix inverse;
    if (!canvas->getLocalToDeviceAs3x3().invert(&inverse)) return {};
    return path_.snapshot().tryMakeTransform(inverse);
  }

  void Stroke(const Napi::CallbackInfo& info) {
    auto* canvas = Canvas();
    if (!canvas || !info[0].IsArray()) return;
    if (auto path = PathInCurrentSpace(canvas)) {
      if (auto paint=StrokePaint(info[0].As<Napi::Array>(),canvas)) {
        CompositeDraw(canvas,*paint,[&](const SkPaint& ink){canvas->drawPath(*path,ink);});
      }
    }
  }

  void StrokeRect(const Napi::CallbackInfo& info) {
    SkRect rect;
    if (!Rect(info, 5, rect) || !info[4].IsArray()) return;
    auto* canvas=Canvas();
    auto paint=StrokePaint(info[4].As<Napi::Array>(),canvas);
    if (!paint) return;
    CompositeDraw(canvas,*paint,[&](const SkPaint& ink){
      if (rect.width() == 0 || rect.height() == 0) {
        canvas->drawLine(rect.left(),rect.top(),rect.right(),rect.bottom(),ink);
      } else canvas->drawRect(rect,ink);
    });
  }

  bool ContainsStroke(SkCanvas* canvas, SkPoint point, const Napi::Array& style) {
    auto path = PathInCurrentSpace(canvas);
    SkMatrix inverse;
    if (!path || !canvas->getLocalToDeviceAs3x3().invert(&inverse)) return false;
    auto paint=StrokePaint(style,canvas,true);
    return paint && skpathutils::FillPathWithPaint(*path,*paint).contains(inverse.mapPoint(point));
  }

  Napi::Value IsPointInPath(const Napi::CallbackInfo& info) {
    std::array<float,2> v;
    return Napi::Boolean::New(info.Env(), ReadCoordinates(info,v) &&
        Path(info[2].ToBoolean()).contains(v[0],v[1]));
  }

  Napi::Value IsPointInStroke(const Napi::CallbackInfo& info) {
    auto* canvas = Canvas();
    std::array<float,2> v;
    return Napi::Boolean::New(info.Env(), canvas && ReadCoordinates(info,v) && info[2].IsArray() &&
        ContainsStroke(canvas,{v[0],v[1]},info[2].As<Napi::Array>()));
  }

  void Clip(const Napi::CallbackInfo& info) {
    auto* canvas = Canvas();
    if (!canvas) return;
    const auto matrix = canvas->getLocalToDevice();
    canvas->resetMatrix();
    canvas->clipPath(Path(info[0].ToBoolean()), true);
    canvas->setMatrix(matrix);
  }

  bool Submit() {
    if (!surface_) return false;
    auto recording = recorder_->snap();
    if (!recording) return true;
    skgpu::graphite::InsertRecordingInfo submission;
    submission.fRecording = recording.get();
    return context_->insertRecording(submission) && context_->submit();
  }

  void Flush(const Napi::CallbackInfo& info) {
    if (!Submit()) {
      Error(info.Env(), "Graphite recording submission failed");
    }
  }

  std::optional<SkIRect> PixelRect(const Napi::CallbackInfo& info) const {
    if (!surface_) return {};
    std::array<int, 4> values;
    for (size_t i = 0; i < values.size(); ++i) {
      if (!info[i].IsNumber()) return {};
      const auto value = info[i].As<Napi::Number>().DoubleValue();
      if (!std::isfinite(value) || value < 0 || value > std::numeric_limits<int>::max()) return {};
      values[i] = static_cast<int>(value);
    }
    auto [x,y,w,h] = values;
    if (!w || !h || w > surface_->width() || h > surface_->height() ||
        x > surface_->width()-w || y > surface_->height()-h) return {};
    return SkIRect::MakeXYWH(x,y,w,h);
  }

  static SkImageInfo PixelInfo(const SkIRect& rect) {
    return SkImageInfo::Make(rect.width(), rect.height(), kRGBA_8888_SkColorType,
                             kUnpremul_SkAlphaType, SkColorSpace::MakeSRGB());
  }

  Napi::Value ReadPixels(const Napi::CallbackInfo& info) {
    auto env = info.Env();
    auto rect = PixelRect(info);
    if (!rect || !Submit()) {
      Error(env, "Cannot read Canvas pixels");
      return env.Undefined();
    }
    using Result = std::unique_ptr<const SkImage::AsyncReadResult>;
    auto result = std::make_shared<Result>();
    context_->asyncRescaleAndReadPixels(surface_.get(), PixelInfo(*rect), *rect,
        SkImage::RescaleGamma::kSrc, SkImage::RescaleMode::kNearest,
        [](void* data, Result pixels) {
          std::unique_ptr<std::shared_ptr<Result>> destination(static_cast<std::shared_ptr<Result>*>(data));
          **destination = std::move(pixels);
        }, new std::shared_ptr<Result>(result));
    if (!context_->submit(skgpu::graphite::SyncToCpu::kYes) || !*result) {
      Error(env, "Graphite pixel readback failed");
      return env.Undefined();
    }
    const size_t rowBytes = size_t(rect->width())*4;
    auto output = Napi::Uint8Array::New(env,rowBytes*rect->height());
    auto* data = static_cast<const uint8_t*>((*result)->data(0));
    for (int row = 0; row < rect->height(); ++row) {
      std::memcpy(output.Data()+size_t(row)*rowBytes,
                  data+size_t(row)*(*result)->rowBytes(0),rowBytes);
    }
    return output;
  }

  void WritePixels(const Napi::CallbackInfo& info) {
    auto rect = PixelRect(info);
    if (!rect || !info[4].IsTypedArray() ||
        info[4].As<Napi::TypedArray>().TypedArrayType() != napi_uint8_array) return;
    auto data = info[4].As<Napi::Uint8Array>();
    const size_t rowBytes = size_t(rect->width())*4;
    if (data.ElementLength() != rowBytes*rect->height()) return;
    const SkPixmap pixels(PixelInfo(*rect), data.Data(), rowBytes);
    surface_->writePixels(pixels, rect->x(), rect->y());
  }

  wgpu::Texture SnapshotTexture(wgpu::Texture input) {
    if (input.Get() != texture_.Get()) return input;
    if (!Submit()) return {};
    wgpu::TextureDescriptor descriptor;
    descriptor.size = {input.GetWidth(),input.GetHeight(),1};
    descriptor.format = input.GetFormat();
    descriptor.usage = wgpu::TextureUsage::CopyDst | wgpu::TextureUsage::TextureBinding;
    auto copy = device_.CreateTexture(&descriptor);
    auto encoder = device_.CreateCommandEncoder();
    wgpu::TexelCopyTextureInfo source;
    source.texture = input;
    wgpu::TexelCopyTextureInfo destination;
    destination.texture = copy;
    encoder.CopyTextureToTexture(&source,&destination,&descriptor.size);
    auto commands = encoder.Finish();
    device_.GetQueue().Submit(1,&commands);
    return copy;
  }

  void DrawImage(const Napi::CallbackInfo& info) {
    auto env = info.Env();
    if (!info[1].IsArray()) return;
    auto args = info[1].As<Napi::Array>();
    std::array<float,10> v;
    for (uint32_t i=0;i<v.size();++i) {
      auto value=args.Get(i);
      if (!value.IsNumber() || !std::isfinite(v[i]=value.As<Napi::Number>().FloatValue())) return;
    }
    auto image=TextureImage(info[0],info[2].ToBoolean(),true);
    if (!image) {
      Error(env,"Graphite could not sample the image texture");
      return;
    }
    SkPaint paint;
    if (v[8]<0 || v[8]>1 || v[9]<0 || v[9]>int(SkBlendMode::kLastMode)) return;
    paint.setAlphaf(v[8]);
    paint.setBlendMode(static_cast<SkBlendMode>(static_cast<int>(v[9])));
    SetEffects(paint,info[4],Canvas());
    if (info.Length()>5 && info[5].IsArray()) {
      std::array<float,3> tint;
      if (!ReadArray(info[5],tint)) return;
      const float matrix[20]={tint[0],0,0,0,0, 0,tint[1],0,0,0,
                              0,0,tint[2],0,0, 0,0,0,1,0};
      paint.setColorFilter(SkColorFilters::Matrix(matrix));
    }
    const auto sampling = info[3].IsNumber()?Sampling(info[3].As<Napi::Number>().FloatValue()):Sampling(0);
    CompositeDraw(Canvas(),paint,[&](const SkPaint& ink){
      Canvas()->drawImageRect(image,SkRect::MakeXYWH(v[0],v[1],v[2],v[3]),
          SkRect::MakeXYWH(v[4],v[5],v[6],v[7]),sampling,&ink,
          SkCanvas::kStrict_SrcRectConstraint);
    });
  }

  struct TextLine {
    sk_cfp<CTLineRef> line;
    double advance=0;
    CGFloat ascent=0,descent=0;
    CGRect ink=CGRectZero;
    float alignment=0;
    float baseline=0;
  };

  std::optional<TextLine> MakeTextLine(const Napi::Value& value,const Napi::Value& fontValue) {
    if (!value.IsString() || !fontValue.IsArray()) return {};
    auto font=fontValue.As<Napi::Array>();
    const auto family=font.Get(uint32_t{0});
    const auto size=font.Get(uint32_t{1});
    const auto bold=font.Get(uint32_t{2});
    const auto italic=font.Get(uint32_t{3});
    const auto alignment=font.Get(uint32_t{4});
    const auto baseline=font.Get(uint32_t{5});
    const auto direction=font.Get(uint32_t{6});
    if (!family.IsString() || !size.IsNumber() || !alignment.IsNumber() ||
        !baseline.IsNumber() || !direction.IsNumber()) return {};
    const auto pixels=size.As<Napi::Number>().DoubleValue();
    if (!std::isfinite(pixels) || pixels<=0 || pixels>16384) return {};
    auto string=[](const Napi::Value& v) {
      const auto utf8=v.As<Napi::String>().Utf8Value();
      return sk_cfp<CFStringRef>(CFStringCreateWithBytes(kCFAllocatorDefault,
          reinterpret_cast<const UInt8*>(utf8.data()),utf8.size(),kCFStringEncodingUTF8,false));
    };
    auto name=string(family);
    auto contents=string(value);
    if (!name || !contents) return {};
    const auto local = fonts_.find(family.As<Napi::String>().Utf8Value());
    sk_cfp<CTFontRef> face(local == fonts_.end() ? CTFontCreateWithName(name.get(),pixels,nullptr)
        : CTFontCreateWithGraphicsFont(local->second.get(),pixels,nullptr,nullptr));
    if (!face) return {};
    const auto traits=CTFontSymbolicTraits((bold.ToBoolean()?kCTFontBoldTrait:0)|
        (italic.ToBoolean()?kCTFontItalicTrait:0));
    if (traits) {
      sk_cfp<CTFontRef> styled(CTFontCreateCopyWithSymbolicTraits(face.get(),pixels,nullptr,traits,traits));
      if (styled) face=std::move(styled);
    }
    const int bidi=direction.As<Napi::Number>().Int32Value();
    sk_cfp<CFNumberRef> bidiNumber(CFNumberCreate(kCFAllocatorDefault,kCFNumberIntType,&bidi));
    const void* directionValue[]={bidiNumber.get()};
    sk_cfp<CFArrayRef> directions(CFArrayCreate(kCFAllocatorDefault,directionValue,1,&kCFTypeArrayCallBacks));
    const void* keys[]={kCTFontAttributeName,kCTWritingDirectionAttributeName};
    const void* values[]={face.get(),directions.get()};
    sk_cfp<CFDictionaryRef> attributes(CFDictionaryCreate(kCFAllocatorDefault,keys,values,2,
        &kCFTypeDictionaryKeyCallBacks,&kCFTypeDictionaryValueCallBacks));
    sk_cfp<CFAttributedStringRef> attributed(CFAttributedStringCreate(kCFAllocatorDefault,contents.get(),attributes.get()));
    if (!attributed) return {};
    TextLine text{sk_cfp<CTLineRef>(CTLineCreateWithAttributedString(attributed.get()))};
    if (!text.line) return {};
    text.advance=CTLineGetTypographicBounds(text.line.get(),&text.ascent,&text.descent,nullptr);
    if (text.ascent==0) text.ascent=CTFontGetAscent(face.get());
    if (text.descent==0) text.descent=CTFontGetDescent(face.get());
    text.ink=CTLineGetImageBounds(text.line.get(),nullptr);
    if (CGRectIsNull(text.ink)) text.ink=CGRectZero;
    text.alignment=alignment.As<Napi::Number>().FloatValue();
    switch (baseline.As<Napi::Number>().Uint32Value()) {
      case 1: text.baseline=text.ascent; break;
      case 2: text.baseline=0.8f*text.ascent; break;
      case 3: text.baseline=(text.ascent-text.descent)/2; break;
      case 4:
      case 5: text.baseline=-text.descent; break;
    }
    return text;
  }

  Napi::Value MeasureText(const Napi::CallbackInfo& info) {
    auto text=MakeTextLine(info[0],info[1]);
    if (!text) return info.Env().Undefined();
    auto result=Napi::Object::New(info.Env());
    const auto x=text->advance*text->alignment;
    result.Set("width",text->advance);
    result.Set("actualBoundingBoxLeft",x-CGRectGetMinX(text->ink));
    result.Set("actualBoundingBoxRight",CGRectGetMaxX(text->ink)-x);
    result.Set("actualBoundingBoxAscent",CGRectGetMaxY(text->ink)-text->baseline);
    result.Set("actualBoundingBoxDescent",text->baseline-CGRectGetMinY(text->ink));
    result.Set("fontBoundingBoxAscent",text->ascent-text->baseline);
    result.Set("fontBoundingBoxDescent",text->descent+text->baseline);
    result.Set("alphabeticBaseline",-text->baseline);
    result.Set("hangingBaseline",0.8*text->ascent-text->baseline);
    result.Set("ideographicBaseline",-text->descent-text->baseline);
    result.Set("emHeightAscent",text->ascent-text->baseline);
    result.Set("emHeightDescent",text->descent+text->baseline);
    return result;
  }

  void DrawText(const Napi::CallbackInfo& info) {
    auto* canvas=Canvas();
    auto text=MakeTextLine(info[0],info[1]);
    std::array<float,3> coordinates;
    if (!canvas || !text || !ReadArray(info[2],coordinates)) return;
    SkPaint paint;
    if (info[4].ToBoolean()) {
      if (!info[3].IsArray()) return;
      auto stroke=StrokePaint(info[3].As<Napi::Array>(),canvas);
      if (!stroke) return;
      paint=*stroke;
    } else if (!SetPaint(paint,info[3],canvas)) return;
    auto [x,y,maxWidth]=coordinates;
    const float scale=maxWidth>0 && text->advance>maxWidth ? maxWidth/text->advance : 1;
    const SkPoint origin={x-float(text->advance)*text->alignment*scale,y+text->baseline};
    auto runs=CTLineGetGlyphRuns(text->line.get());
    CompositeDraw(canvas,paint,[&](const SkPaint& ink){
      for (CFIndex i=0;i<CFArrayGetCount(runs);++i) {
        auto run=static_cast<CTRunRef>(CFArrayGetValueAtIndex(runs,i));
        auto attributes=CTRunGetAttributes(run);
        auto ctFont=static_cast<CTFontRef>(CFDictionaryGetValue(attributes,kCTFontAttributeName));
        if (!ctFont) continue;
        auto typeface=SkMakeTypefaceFromCTFont(ctFont);
        if (!typeface) continue;
        SkFont font(std::move(typeface),CTFontGetSize(ctFont),scale,0);
        font.setEdging(SkFont::Edging::kAntiAlias);
        auto count=CTRunGetGlyphCount(run);
        if (count<=0) continue;
        std::vector<CGGlyph> glyphs(count);
        std::vector<CGPoint> locations(count);
        CTRunGetGlyphs(run,CFRangeMake(0,count),glyphs.data());
        CTRunGetPositions(run,CFRangeMake(0,count),locations.data());
        std::vector<SkPoint> points;
        points.reserve(count);
        for (const auto& position:locations) points.push_back({float(position.x)*scale,-float(position.y)});
        canvas->drawGlyphs({glyphs.data(),glyphs.size()},{points.data(),points.size()},origin,font,ink);
      }
    });
  }

  void Dispose(const Napi::CallbackInfo&) {
    fonts_.clear();
    surface_.reset();
    recorder_.reset();
    context_.reset();
    texture_ = nullptr;
    device_ = nullptr;
  }

  std::shared_ptr<skgpu::graphite::Context> context_;
  std::unique_ptr<skgpu::graphite::Recorder> recorder_;
  sk_sp<SkSurface> surface_;
  SkPathBuilder path_;
  std::vector<SkPathBuilder> savedPaths_;
  wgpu::Device device_;
  std::unordered_map<std::string, sk_cfp<CGFontRef>> fonts_;
  wgpu::Texture texture_;
};

}  // namespace

void InstallGraphiteCanvas(napi_env env) {
  Napi::Env napi(env);
  napi.Global().Set("GraphiteCanvas", GraphiteCanvas::Define(napi));
}
