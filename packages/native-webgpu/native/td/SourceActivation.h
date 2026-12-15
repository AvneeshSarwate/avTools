#pragma once
#include <deque>
#include <string>
#include <stdexcept>
#include <optional>
#include <sstream>
#include <functional>
#include <memory>
// Identity is shared across selection, pinned reloads and in-flight jobs.
// Only compiler notifications (or uncached Text DAT reads) compare contents.
class Bundle {
  std::shared_ptr<const std::string> data;
 public:
  Bundle()=default;
  Bundle(const char* value){if(value&&*value)data=std::make_shared<const std::string>(value);}
  const std::string& text()const{static const std::string blank;return data?*data:blank;}
  bool empty()const{return !data;}
  void clear(){data.reset();}
  void update(const char* value){if(text()!=value)*this=Bundle(value);}
  bool operator==(const Bundle& b)const{return data==b.data;}
  bool operator!=(const Bundle& b)const{return data!=b.data;}
  bool operator==(const char* s)const{return text()==s;}
};
class SourceActivation {
 public:
  struct Version {std::string identity;Bundle code;std::string baseDirectory;bool operator==(const Version& b)const{return identity==b.identity&&code==b.code;}};
  struct Choice {Version version;bool restart=false,control=false;};
 private:
  Version available,active;
  Bundle observed;
  std::optional<Choice> pinned;
  std::string selected;
  std::deque<std::optional<Version>> requests; // Reload=true; Reset=false. Never coalesce controls.
  bool automatic=true,started=false;
 public:
  void observe(std::string identity,const Bundle& code,bool enabled,std::function<std::string()> directory={}){
    automatic=enabled;
    if(selected!=identity){selected=std::move(identity);available={selected,{}};observed.clear();}
    if(!code.empty() && code!=observed){
      if(available.code.text()!=code.text()){
        // Reverting a pending edit to the currently running program is a no-op.
        if(selected==active.identity && active.code.text()==code.text())available=active;
        else available={selected,code,directory?directory():std::string()};
      }
      observed=code;
    }
    // A Reload is accepted at the first cook that observes it. Freeze the
    // available version now, even if a busy TOP cannot submit until later.
    for(auto& request:requests)if(!request)request=available;
  }
  void request(bool reload){if(requests.size()>=16)throw std::runtime_error("Reload/Reset queue full (16)");requests.push_back(reload?std::nullopt:std::optional<Version>(active));}
  Choice current()const{return {active,false,false};}
  void pin(const Choice& choice){pinned=choice;pinned->restart=true;}
  void reject(const Choice& choice){if(choice.control&&!requests.empty())requests.pop_front();pinned.reset();}
  Choice choose(){
    if(pinned)return *pinned;
    if(!requests.empty()){
      if(!requests.front())requests.front()=available;
      const auto& version=*requests.front();
      if(version.code.empty()){requests.pop_front();throw std::runtime_error("No successful source available for this Reload/Reset");}
      return {version,true,true};
    }
    if((!started||automatic)&&!available.code.empty()&&(!started||!(available==active)))return {available,true,false};
    return {active,false,false};
  }
  void accepted(const Choice& choice){active=choice.version;started=true;pinned.reset();if(choice.control&&!requests.empty())requests.pop_front();}
  std::string status()const{return !requests.empty()?"Reload Pending (next accepted submission)":!started?"Waiting for source":!(available==active)?"Pending Reload":"Active (see runtime diagnostics)";}
  static std::string fingerprint(const Version& v){uint64_t hash=14695981039346656037ull;for(unsigned char c:v.code.text()){hash^=c;hash*=1099511628211ull;}std::ostringstream s;s<<std::hex<<hash;return v.code.empty()?"none":s.str();}
  std::string identities()const{return "selected="+selected+"; available="+fingerprint(available)+"; active="+active.identity+"@"+fingerprint(active);}

};
