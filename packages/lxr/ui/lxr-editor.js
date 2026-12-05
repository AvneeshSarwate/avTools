var qs = Object.defineProperty;
var Ws = (e, t, i) => t in e ? qs(e, t, { enumerable: !0, configurable: !0, writable: !0, value: i }) : e[t] = i;
var Ri = (e, t, i) => Ws(e, typeof t != "symbol" ? t + "" : t, i);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function co(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const i of e.split(",")) t[i] = 1;
  return (i) => i in t;
}
const X = {}, dt = [], Ve = () => {
}, Fn = () => !1, xi = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), _i = (e) => e.startsWith("onUpdate:"), ae = Object.assign, uo = (e, t) => {
  const i = e.indexOf(t);
  i > -1 && e.splice(i, 1);
}, Vs = Object.prototype.hasOwnProperty, I = (e, t) => Vs.call(e, t), C = Array.isArray, tt = (e) => Ft(e) === "[object Map]", ui = (e) => Ft(e) === "[object Set]", Do = (e) => Ft(e) === "[object Date]", E = (e) => typeof e == "function", oe = (e) => typeof e == "string", Ne = (e) => typeof e == "symbol", j = (e) => e !== null && typeof e == "object", Sn = (e) => (j(e) || E(e)) && E(e.then) && E(e.catch), On = Object.prototype.toString, Ft = (e) => On.call(e), Ns = (e) => Ft(e).slice(8, -1), An = (e) => Ft(e) === "[object Object]", fo = (e) => oe(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Lt = /* @__PURE__ */ co(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Is = 1e4, wi = (e) => {
  let t = /* @__PURE__ */ Object.create(null), i = 0;
  return ((o) => {
    const n = t[o];
    return n !== void 0 ? n : (++i > Is && (t = /* @__PURE__ */ Object.create(null), i = 1), t[o] = e(o));
  });
}, $s = /-\w/g, Ae = /* @__PURE__ */ wi((e) => e.replace($s, (t) => t.slice(1).toUpperCase())), zs = /\B([A-Z])/g, st = /* @__PURE__ */ wi(
  (e) => e.replace(zs, "-$1").toLowerCase()
), Mn = /* @__PURE__ */ wi((e) => e.charAt(0).toUpperCase() + e.slice(1)), Di = /* @__PURE__ */ wi((e) => e ? `on${Mn(e)}` : ""), We = (e, t) => !Object.is(e, t), li = (e, ...t) => {
  for (let i = 0; i < e.length; i++)
    e[i](...t);
}, Tn = (e, t, i, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: i
  });
}, mo = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let Eo;
const ki = () => Eo || (Eo = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Gt(e) {
  if (C(e)) {
    const t = {};
    for (let i = 0; i < e.length; i++) {
      const o = e[i], n = oe(o) ? Us(o) : Gt(o);
      if (n)
        for (const s in n)
          t[s] = n[s];
    }
    return t;
  } else if (oe(e) || j(e))
    return e;
}
const Ks = /;(?![^(]*\))/g, Bs = /:([^]+)/, js = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Us(e) {
  const t = {};
  return e.replace(js, (i) => i.startsWith("/*") ? "" : i).split(Ks).forEach((i) => {
    if (i) {
      const o = i.split(Bs);
      o.length > 1 && (t[o[0].trim()] = o[1].trim());
    }
  }), t;
}
function Xt(e) {
  let t = "";
  if (oe(e))
    t = e;
  else if (C(e))
    for (let i = 0; i < e.length; i++) {
      const o = Xt(e[i]);
      o && (t += o + " ");
    }
  else if (j(e))
    for (const i in e)
      e[i] && (t += i + " ");
  return t.trim();
}
const Gs = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Xs = /* @__PURE__ */ co(Gs);
function Pn(e) {
  return !!e || e === "";
}
function Js(e, t, i) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let n = 0; o && n < e.length; n++)
    o = Fi(e[n], t[n], i);
  return o;
}
function Ho(e, t, i) {
  if (e.size !== t.size) return !1;
  const o = Array.from(t), n = new Uint8Array(o.length);
  for (const s of e) {
    let a = -1;
    for (let r = 0; r < o.length; r++)
      if (!n[r] && Fi(s, o[r], i)) {
        a = r;
        break;
      }
    if (a < 0) return !1;
    n[a] = 1;
  }
  return !0;
}
function Ys(e, t, i) {
  let o = tt(e), n = tt(t);
  if (o || n || (o = ui(e), n = ui(t), o || n))
    return o && n ? Ho(e, t, i) : !1;
  const s = Object.keys(e).length, a = Object.keys(t).length;
  if (s !== a)
    return !1;
  for (const r in e) {
    const l = I(e, r), d = I(t, r);
    if (l && !d || !l && d || !Fi(e[r], t[r], i))
      return !1;
  }
  return Wo(e) === Wo(t);
}
function qo(e, t, i, o) {
  i || (i = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [n, s] = i;
  if (n.has(e) || s.has(t))
    return n.get(e) === t && s.get(t) === e;
  n.set(e, t), s.set(t, e);
  const a = o(e, t, i);
  return n.delete(e), s.delete(t), a;
}
function Fi(e, t, i) {
  if (e === t) return !0;
  let o = Do(e), n = Do(t);
  return o || n ? o && n ? e.getTime() === t.getTime() : !1 : (o = Ne(e), n = Ne(t), o || n ? e === t : (o = C(e), n = C(t), o || n ? o && n ? qo(e, t, i, Js) : !1 : (o = j(e), n = j(t), o || n ? !o || !n ? !1 : qo(e, t, i, Ys) : String(e) === String(t))));
}
function Wo(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Ft(e) : String(e);
}
const Cn = (e) => !!(e && e.__v_isRef === !0), re = (e) => oe(e) ? e : e == null ? "" : C(e) || j(e) && (e.toString === On || !E(e.toString)) ? Cn(e) ? re(e.value) : JSON.stringify(e, Ln, 2) : String(e), Ln = (e, t) => Cn(t) ? Ln(e, t.value) : tt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (i, [o, n], s) => (i[Ei(o, s) + " =>"] = n, i),
    {}
  )
} : ui(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((i) => Ei(i))
} : Ne(t) ? Ei(t) : j(t) && !C(t) && !An(t) ? String(t) : t, Ei = (e, t = "") => {
  var i;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Ne(e) ? `Symbol(${(i = e.description) != null ? i : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ce;
class Zs {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && ce && (ce.active ? (this.parent = ce, this.index = (ce.scopes || (ce.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let t, i;
      if (this.scopes) {
        const o = this.scopes.slice();
        for (t = 0, i = o.length; t < i; t++)
          o[t].pause();
      }
      for (t = 0, i = this.effects.length; t < i; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, i;
      if (this.scopes) {
        const n = this.scopes.slice();
        for (t = 0, i = n.length; t < i; t++)
          n[t].resume();
      }
      const o = this.effects.slice();
      for (t = 0, i = o.length; t < i; t++)
        o[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const i = ce;
      try {
        return ce = this, t();
      } finally {
        ce = i;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = ce, ce = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (ce === this)
        ce = this.prevScope;
      else {
        let t = ce;
        for (; t; ) {
          if (t.prevScope === this) {
            t.prevScope = this.prevScope;
            break;
          }
          t = t.prevScope;
        }
      }
      this.prevScope = void 0;
    }
  }
  stop(t) {
    if (this._active) {
      this._active = !1;
      let i, o;
      for (i = 0, o = this.effects.length; i < o; i++)
        this.effects[i].stop();
      for (this.effects.length = 0, i = 0, o = this.cleanups.length; i < o; i++)
        this.cleanups[i]();
      if (this.cleanups.length = 0, this.scopes) {
        const n = this.scopes.slice();
        for (i = 0, o = n.length; i < o; i++)
          n[i].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const n = this.parent.scopes.pop();
        n && n !== this && (this.parent.scopes[this.index] = n, n.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function Qs() {
  return ce;
}
let Y;
const Hi = /* @__PURE__ */ new WeakSet();
class Rn {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ce && (ce.active ? ce.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Hi.has(this) && (Hi.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || En(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Vo(this), Hn(this);
    const t = Y, i = Me;
    Y = this, Me = !0;
    try {
      return this.fn();
    } finally {
      qn(this), Y = t, Me = i, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        go(t);
      this.deps = this.depsTail = void 0, Vo(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Hi.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Ji(this) && this.run();
  }
  get dirty() {
    return Ji(this);
  }
}
let Dn = 0, Rt, Dt;
function En(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Dt, Dt = e;
    return;
  }
  e.next = Rt, Rt = e;
}
function po() {
  Dn++;
}
function ho() {
  if (--Dn > 0)
    return;
  if (Dt) {
    let t = Dt;
    for (Dt = void 0; t; ) {
      const i = t.next;
      t.next = void 0, t.flags &= -9, t = i;
    }
  }
  let e;
  for (; Rt; ) {
    let t = Rt;
    for (Rt = void 0; t; ) {
      const i = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (o) {
          e || (e = o);
        }
      t = i;
    }
  }
  if (e) throw e;
}
function Hn(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function qn(e) {
  let t, i = e.depsTail, o = i;
  for (; o; ) {
    const n = o.prevDep;
    o.version === -1 ? (o === i && (i = n), go(o), ea(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = n;
  }
  e.deps = t, e.depsTail = i;
}
function Ji(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Wn(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Wn(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Nt) || (e.globalVersion = Nt, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Ji(e))))
    return;
  e.flags |= 2;
  const t = e.dep, i = Y, o = Me;
  Y = e, Me = !0;
  try {
    Hn(e);
    const n = e.fn(e._value);
    (t.version === 0 || We(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
  } catch (n) {
    throw t.version++, n;
  } finally {
    Y = i, Me = o, qn(e), e.flags &= -3;
  }
}
function go(e, t = !1) {
  const { dep: i, prevSub: o, nextSub: n } = e;
  if (o && (o.nextSub = n, e.prevSub = void 0), n && (n.prevSub = o, e.nextSub = void 0), i.subs === e && (i.subs = o, !o && i.computed)) {
    i.computed.flags &= -5;
    for (let s = i.computed.deps; s; s = s.nextDep)
      go(s, !0);
  }
  !t && !--i.sc && i.map && i.map.delete(i.key);
}
function ea(e) {
  const { prevDep: t, nextDep: i } = e;
  t && (t.nextDep = i, e.prevDep = void 0), i && (i.prevDep = t, e.nextDep = void 0);
}
let Me = !0;
const Vn = [];
function Ie() {
  Vn.push(Me), Me = !1;
}
function $e() {
  const e = Vn.pop();
  Me = e === void 0 ? !0 : e;
}
function Vo(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const i = Y;
    Y = void 0;
    try {
      t();
    } finally {
      Y = i;
    }
  }
}
let Nt = 0;
class ta {
  constructor(t, i) {
    this.sub = t, this.dep = i, this.version = i.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class vo {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!Y || !Me || Y === this.computed)
      return;
    let i = this.activeLink;
    if (i === void 0 || i.sub !== Y)
      i = this.activeLink = new ta(Y, this), Y.deps ? (i.prevDep = Y.depsTail, Y.depsTail.nextDep = i, Y.depsTail = i) : Y.deps = Y.depsTail = i, Nn(i);
    else if (i.version === -1 && (i.version = this.version, i.nextDep)) {
      const o = i.nextDep;
      o.prevDep = i.prevDep, i.prevDep && (i.prevDep.nextDep = o), i.prevDep = Y.depsTail, i.nextDep = void 0, Y.depsTail.nextDep = i, Y.depsTail = i, Y.deps === i && (Y.deps = o);
    }
    return i;
  }
  trigger(t) {
    this.version++, Nt++, this.notify(t);
  }
  notify(t) {
    po();
    try {
      for (let i = this.subs; i; i = i.prevSub)
        i.sub.notify() && i.sub.dep.notify();
    } finally {
      ho();
    }
  }
}
function Nn(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        Nn(o);
    }
    const i = e.dep.subs;
    i !== e && (e.prevSub = i, i && (i.nextSub = e)), e.dep.subs = e;
  }
}
const Yi = /* @__PURE__ */ new WeakMap(), mt = /* @__PURE__ */ Symbol(
  ""
), Zi = /* @__PURE__ */ Symbol(
  ""
), It = /* @__PURE__ */ Symbol(
  ""
);
function ue(e, t, i) {
  if (Me && Y) {
    let o = Yi.get(e);
    o || Yi.set(e, o = /* @__PURE__ */ new Map());
    let n = o.get(i);
    n || (o.set(i, n = new vo()), n.map = o, n.key = i), n.track();
  }
}
function Xe(e, t, i, o, n, s) {
  const a = Yi.get(e);
  if (!a) {
    Nt++;
    return;
  }
  const r = (l) => {
    l && l.trigger();
  };
  if (po(), t === "clear")
    a.forEach(r);
  else {
    const l = C(e), d = l && fo(i);
    if (l && i === "length") {
      const u = Number(o);
      a.forEach((m, p) => {
        (p === "length" || p === It || !Ne(p) && p >= u) && r(m);
      });
    } else
      switch ((i !== void 0 || a.has(void 0)) && r(a.get(i)), d && r(a.get(It)), t) {
        case "add":
          l ? d && r(a.get("length")) : (r(a.get(mt)), tt(e) && r(a.get(Zi)));
          break;
        case "delete":
          l || (r(a.get(mt)), tt(e) && r(a.get(Zi)));
          break;
        case "set":
          tt(e) && r(a.get(mt));
          break;
      }
  }
  ho();
}
function yt(e) {
  const t = /* @__PURE__ */ B(e);
  return t === e || (ue(t, "iterate", It), /* @__PURE__ */ we(e)) ? t : /* @__PURE__ */ ze(e) ? /* @__PURE__ */ it(e) ? t.map((i) => nt(ke(i))) : t.map(nt) : t.map(ke);
}
function Si(e) {
  return ue(e = /* @__PURE__ */ B(e), "iterate", It), e;
}
function Ee(e, t) {
  return /* @__PURE__ */ ze(e) ? nt(/* @__PURE__ */ it(e) ? ke(t) : t) : ke(t);
}
const ia = {
  __proto__: null,
  [Symbol.iterator]() {
    return qi(this, Symbol.iterator, (e) => Ee(this, e));
  },
  concat(...e) {
    return yt(this).concat(
      ...e.map((t) => C(t) ? yt(t) : t)
    );
  },
  entries() {
    return qi(this, "entries", (e) => (e[1] = Ee(this, e[1]), e));
  },
  every(e, t) {
    return je(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return je(
      this,
      "filter",
      e,
      t,
      (i) => i.map((o) => Ee(this, o)),
      arguments
    );
  },
  find(e, t) {
    return je(
      this,
      "find",
      e,
      t,
      (i) => Ee(this, i),
      arguments
    );
  },
  findIndex(e, t) {
    return je(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return je(
      this,
      "findLast",
      e,
      t,
      (i) => Ee(this, i),
      arguments
    );
  },
  findLastIndex(e, t) {
    return je(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return je(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Wi(this, "includes", e);
  },
  indexOf(...e) {
    return Wi(this, "indexOf", e);
  },
  join(e) {
    return yt(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Wi(this, "lastIndexOf", e);
  },
  map(e, t) {
    return je(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Mt(this, "pop");
  },
  push(...e) {
    return Mt(this, "push", e);
  },
  reduce(e, ...t) {
    return Io(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Io(this, "reduceRight", e, t);
  },
  shift() {
    return Mt(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return je(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Mt(this, "splice", e);
  },
  toReversed() {
    return yt(this).toReversed();
  },
  toSorted(e) {
    return yt(this).toSorted(e);
  },
  toSpliced(...e) {
    return yt(this).toSpliced(...e);
  },
  unshift(...e) {
    return Mt(this, "unshift", e);
  },
  values() {
    return qi(this, "values", (e) => Ee(this, e));
  }
};
function qi(e, t, i) {
  const o = Si(e), n = o[t], s = n.call(o);
  if (o !== e && !/* @__PURE__ */ we(e)) {
    if (s[Symbol.toStringTag] === "Array Iterator") {
      const a = Object.create(Object.getPrototypeOf(s));
      return a.next = () => No(s.next(), i), n !== In[t] && Object.defineProperties(a, {
        return: {
          get() {
            const r = s.return;
            return typeof r == "function" ? r.bind(s) : r;
          }
        },
        throw: {
          get() {
            const r = s.throw;
            return typeof r == "function" ? r.bind(s) : r;
          }
        }
      }), a;
    }
    s._next = s.next, s.next = () => No(s._next(), i);
  }
  return s;
}
function No(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const In = Array.prototype;
function je(e, t, i, o, n, s) {
  const a = Si(e), r = a !== e && !/* @__PURE__ */ we(e), l = a[t];
  if (l !== In[t]) {
    const m = l.apply(e, s);
    return r ? ke(m) : m;
  }
  let d = i;
  a !== e && (r ? d = function(m, p) {
    return i.call(this, Ee(e, m), p, e);
  } : i.length > 2 && (d = function(m, p) {
    return i.call(this, m, p, e);
  }));
  const u = l.call(a, d, o);
  return r && n ? n(u) : u;
}
function Io(e, t, i, o) {
  const n = Si(e), s = n !== e && !/* @__PURE__ */ we(e);
  let a = i, r = !1;
  n !== e && (s ? (r = o.length === 0, a = function(d, u, m) {
    return r && (r = !1, d = Ee(e, d)), i.call(this, d, Ee(e, u), m, e);
  }) : i.length > 3 && (a = function(d, u, m) {
    return i.call(this, d, u, m, e);
  }));
  const l = n[t](a, ...o);
  return r ? Ee(e, l) : l;
}
function Wi(e, t, i) {
  const o = /* @__PURE__ */ B(e);
  ue(o, "iterate", It);
  const n = o[t](...i);
  return (n === -1 || n === !1) && /* @__PURE__ */ xo(i[0]) ? (i[0] = /* @__PURE__ */ B(i[0]), o[t](...i)) : n;
}
function Mt(e, t, i = []) {
  Ie(), po();
  const o = (/* @__PURE__ */ B(e))[t].apply(e, i);
  return ho(), $e(), o;
}
const oa = /* @__PURE__ */ co("__proto__,__v_isRef,__isVue"), $n = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Ne)
);
function na(e) {
  Ne(e) || (e = String(e));
  const t = /* @__PURE__ */ B(this);
  return ue(t, "has", e), t.hasOwnProperty(e);
}
class zn {
  constructor(t = !1, i = !1) {
    this._isReadonly = t, this._isShallow = i;
  }
  get(t, i, o) {
    if (i === "__v_skip") return t.__v_skip;
    const n = this._isReadonly, s = this._isShallow;
    if (i === "__v_isReactive")
      return !n;
    if (i === "__v_isReadonly")
      return n;
    if (i === "__v_isShallow")
      return s;
    if (i === "__v_raw")
      return o === (n ? s ? pa : Un : s ? jn : Bn).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const a = C(t);
    if (!n) {
      let l;
      if (a && (l = ia[i]))
        return l;
      if (i === "hasOwnProperty")
        return na;
    }
    const r = Reflect.get(
      t,
      i,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ de(t) ? t : o
    );
    if ((Ne(i) ? $n.has(i) : oa(i)) || (n || ue(t, "get", i), s))
      return r;
    if (/* @__PURE__ */ de(r)) {
      const l = a && fo(i) ? r : r.value;
      return n && j(l) ? /* @__PURE__ */ eo(l) : l;
    }
    return j(r) ? n ? /* @__PURE__ */ eo(r) : /* @__PURE__ */ Oi(r) : r;
  }
}
class Kn extends zn {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, i, o, n) {
    let s = t[i];
    const a = C(t) && fo(i);
    if (!this._isShallow) {
      const d = /* @__PURE__ */ ze(s);
      if (!/* @__PURE__ */ we(o) && !/* @__PURE__ */ ze(o) && (s = /* @__PURE__ */ B(s), o = /* @__PURE__ */ B(o)), !a && /* @__PURE__ */ de(s) && !/* @__PURE__ */ de(o))
        return d || (s.value = o), !0;
    }
    const r = a ? Number(i) < t.length : I(t, i), l = Reflect.set(
      t,
      i,
      o,
      /* @__PURE__ */ de(t) ? t : n
    );
    return t === /* @__PURE__ */ B(n) && l && (r ? We(o, s) && Xe(t, "set", i, o) : Xe(t, "add", i, o)), l;
  }
  deleteProperty(t, i) {
    const o = I(t, i);
    t[i];
    const n = Reflect.deleteProperty(t, i);
    return n && o && Xe(t, "delete", i, void 0), n;
  }
  has(t, i) {
    const o = Reflect.has(t, i);
    return (!Ne(i) || !$n.has(i)) && ue(t, "has", i), o;
  }
  ownKeys(t) {
    return ue(
      t,
      "iterate",
      C(t) ? "length" : mt
    ), Reflect.ownKeys(t);
  }
}
class sa extends zn {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, i) {
    return !0;
  }
  deleteProperty(t, i) {
    return !0;
  }
}
const aa = /* @__PURE__ */ new Kn(), ra = /* @__PURE__ */ new sa(), la = /* @__PURE__ */ new Kn(!0);
const Qi = (e) => e, ii = (e) => Reflect.getPrototypeOf(e);
function ca(e, t, i) {
  return function(...o) {
    const n = this.__v_raw, s = /* @__PURE__ */ B(n), a = tt(s), r = e === "entries" || e === Symbol.iterator && a, l = e === "keys" && a, d = n[e](...o), u = i ? Qi : t ? nt : ke;
    return !t && ue(
      s,
      "iterate",
      l ? Zi : mt
    ), ae(
      // inheriting all iterator properties
      Object.create(d),
      {
        // iterator protocol
        next() {
          const { value: m, done: p } = d.next();
          return p ? { value: m, done: p } : {
            value: r ? [u(m[0]), u(m[1])] : u(m),
            done: p
          };
        }
      }
    );
  };
}
function oi(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function ua(e, t) {
  const i = {
    get(n) {
      const s = this.__v_raw, a = /* @__PURE__ */ B(s), r = /* @__PURE__ */ B(n);
      e || (We(n, r) && ue(a, "get", n), ue(a, "get", r));
      const { has: l } = ii(a), d = t ? Qi : e ? nt : ke;
      if (l.call(a, n))
        return d(s.get(n));
      if (l.call(a, r))
        return d(s.get(r));
      s !== a && s.get(n);
    },
    get size() {
      const n = this.__v_raw;
      return !e && ue(/* @__PURE__ */ B(n), "iterate", mt), n.size;
    },
    has(n) {
      const s = this.__v_raw, a = /* @__PURE__ */ B(s), r = /* @__PURE__ */ B(n);
      return e || (We(n, r) && ue(a, "has", n), ue(a, "has", r)), n === r ? s.has(n) : s.has(n) || s.has(r);
    },
    forEach(n, s) {
      const a = this, r = a.__v_raw, l = /* @__PURE__ */ B(r), d = t ? Qi : e ? nt : ke;
      return !e && ue(l, "iterate", mt), r.forEach((u, m) => n.call(s, d(u), d(m), a));
    }
  };
  return ae(
    i,
    e ? {
      add: oi("add"),
      set: oi("set"),
      delete: oi("delete"),
      clear: oi("clear")
    } : {
      add(n) {
        const s = /* @__PURE__ */ B(this), a = ii(s), r = /* @__PURE__ */ B(n), l = !t && !/* @__PURE__ */ we(n) && !/* @__PURE__ */ ze(n) ? r : n;
        return a.has.call(s, l) || We(n, l) && a.has.call(s, n) || We(r, l) && a.has.call(s, r) || (s.add(l), Xe(s, "add", l, l)), this;
      },
      set(n, s) {
        !t && !/* @__PURE__ */ we(s) && !/* @__PURE__ */ ze(s) && (s = /* @__PURE__ */ B(s));
        const a = /* @__PURE__ */ B(this), { has: r, get: l } = ii(a);
        let d = r.call(a, n);
        d || (n = /* @__PURE__ */ B(n), d = r.call(a, n));
        const u = l.call(a, n);
        return a.set(n, s), d ? We(s, u) && Xe(a, "set", n, s) : Xe(a, "add", n, s), this;
      },
      delete(n) {
        const s = /* @__PURE__ */ B(this), { has: a, get: r } = ii(s);
        let l = a.call(s, n);
        l || (n = /* @__PURE__ */ B(n), l = a.call(s, n)), r && r.call(s, n);
        const d = s.delete(n);
        return l && Xe(s, "delete", n, void 0), d;
      },
      clear() {
        const n = /* @__PURE__ */ B(this), s = n.size !== 0, a = n.clear();
        return s && Xe(
          n,
          "clear",
          void 0,
          void 0
        ), a;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((n) => {
    i[n] = ca(n, e, t);
  }), i;
}
function yo(e, t) {
  const i = ua(e, t);
  return (o, n, s) => n === "__v_isReactive" ? !e : n === "__v_isReadonly" ? e : n === "__v_isShallow" ? t : n === "__v_raw" ? o : Reflect.get(
    I(i, n) && n in o ? i : o,
    n,
    s
  );
}
const fa = {
  get: /* @__PURE__ */ yo(!1, !1)
}, da = {
  get: /* @__PURE__ */ yo(!1, !0)
}, ma = {
  get: /* @__PURE__ */ yo(!0, !1)
};
const Bn = /* @__PURE__ */ new WeakMap(), jn = /* @__PURE__ */ new WeakMap(), Un = /* @__PURE__ */ new WeakMap(), pa = /* @__PURE__ */ new WeakMap();
function ha(e) {
  switch (e) {
    case "Object":
    case "Array":
      return 1;
    case "Map":
    case "Set":
    case "WeakMap":
    case "WeakSet":
      return 2;
    default:
      return 0;
  }
}
// @__NO_SIDE_EFFECTS__
function Oi(e) {
  return /* @__PURE__ */ ze(e) ? e : bo(
    e,
    !1,
    aa,
    fa,
    Bn
  );
}
// @__NO_SIDE_EFFECTS__
function ga(e) {
  return bo(
    e,
    !1,
    la,
    da,
    jn
  );
}
// @__NO_SIDE_EFFECTS__
function eo(e) {
  return bo(
    e,
    !0,
    ra,
    ma,
    Un
  );
}
function bo(e, t, i, o, n) {
  if (!j(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const s = n.get(e);
  if (s)
    return s;
  const a = ha(Ns(e));
  if (a === 0)
    return e;
  const r = new Proxy(
    e,
    a === 2 ? o : i
  );
  return n.set(e, r), r;
}
// @__NO_SIDE_EFFECTS__
function it(e) {
  return /* @__PURE__ */ ze(e) ? /* @__PURE__ */ it(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function ze(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function we(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function xo(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function B(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ B(t) : e;
}
function va(e) {
  return !I(e, "__v_skip") && Object.isExtensible(e) && Tn(e, "__v_skip", !0), e;
}
const ke = (e) => j(e) ? /* @__PURE__ */ Oi(e) : e, nt = (e) => j(e) ? /* @__PURE__ */ eo(e) : e;
// @__NO_SIDE_EFFECTS__
function de(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function et(e) {
  return ya(e, !1);
}
function ya(e, t) {
  return /* @__PURE__ */ de(e) ? e : new ba(e, t);
}
class ba {
  constructor(t, i) {
    this.dep = new vo(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = i ? t : /* @__PURE__ */ B(t), this._value = i ? t : ke(t), this.__v_isShallow = i;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const i = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ we(t) || /* @__PURE__ */ ze(t);
    t = o ? t : /* @__PURE__ */ B(t), We(t, i) && (this._rawValue = t, this._value = o ? t : ke(t), this.dep.trigger());
  }
}
function R(e) {
  return /* @__PURE__ */ de(e) ? e.value : e;
}
const xa = {
  get: (e, t, i) => t === "__v_raw" ? e : R(Reflect.get(e, t, i)),
  set: (e, t, i, o) => {
    const n = e[t];
    return /* @__PURE__ */ de(n) && !/* @__PURE__ */ de(i) ? (n.value = i, !0) : Reflect.set(e, t, i, o);
  }
};
function Gn(e) {
  return /* @__PURE__ */ it(e) ? e : new Proxy(e, xa);
}
class _a {
  constructor(t, i, o) {
    this.fn = t, this.setter = i, this._value = void 0, this.dep = new vo(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Nt - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !i, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Y !== this)
      return En(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Wn(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function wa(e, t, i = !1) {
  let o, n;
  return E(e) ? o = e : (o = e.get, n = e.set), new _a(o, n, i);
}
const ni = {}, fi = /* @__PURE__ */ new WeakMap();
let ft;
function ka(e, t = !1, i = ft) {
  if (i) {
    let o = fi.get(i);
    o || fi.set(i, o = []), o.push(e);
  }
}
function Fa(e, t, i = X) {
  const { immediate: o, deep: n, once: s, scheduler: a, augmentJob: r, call: l } = i, d = (M) => n ? M : /* @__PURE__ */ we(M) || n === !1 || n === 0 ? Je(M, 1) : Je(M);
  let u, m, p, b, S = !1, T = !1;
  if (/* @__PURE__ */ de(e) ? (m = () => e.value, S = /* @__PURE__ */ we(e)) : /* @__PURE__ */ it(e) ? (m = () => d(e), S = !0) : C(e) ? (T = !0, S = e.some((M) => /* @__PURE__ */ it(M) || /* @__PURE__ */ we(M)), m = () => e.map((M) => {
    if (/* @__PURE__ */ de(M))
      return M.value;
    if (/* @__PURE__ */ it(M))
      return d(M);
    if (E(M))
      return l ? l(M, 2) : M();
  })) : E(e) ? t ? m = l ? () => l(e, 2) : e : m = () => {
    if (p) {
      Ie();
      try {
        p();
      } finally {
        $e();
      }
    }
    const M = ft;
    ft = u;
    try {
      return l ? l(e, 3, [b]) : e(b);
    } finally {
      ft = M;
    }
  } : m = Ve, t && n) {
    const M = m, ee = n === !0 ? 1 / 0 : n;
    m = () => Je(M(), ee);
  }
  const Q = Qs(), z = () => {
    u.stop(), Q && Q.active && uo(Q.effects, u);
  };
  if (s && t) {
    const M = t;
    t = (...ee) => {
      try {
        return M(...ee);
      } finally {
        z();
      }
    };
  }
  let q = T ? new Array(e.length).fill(ni) : ni;
  const $ = (M) => {
    if (!(!(u.flags & 1) || !u.dirty && !M))
      if (t) {
        const ee = u.run();
        if (M || n || S || (T ? ee.some((P, W) => We(P, q[W])) : We(ee, q))) {
          const P = ft;
          Ie();
          try {
            p && p(), ft = u;
            const W = [
              ee,
              // pass undefined as the old value when it's changed for the first time
              q === ni ? void 0 : T && q[0] === ni ? [] : q,
              b
            ];
            q = ee, l ? l(t, 3, W) : (
              // @ts-expect-error
              t(...W)
            );
          } finally {
            ft = P, $e();
          }
        }
      } else
        u.run();
  };
  return r && r($), u = new Rn(m), u.scheduler = a ? () => a($, !1) : $, b = (M) => ka(M, !1, u), p = u.onStop = () => {
    const M = fi.get(u);
    if (M) {
      if (l)
        l(M, 4);
      else
        for (const ee of M) ee();
      fi.delete(u);
    }
  }, t ? o ? $(!0) : q = u.run() : a ? a($.bind(null, !0), !0) : u.run(), z.pause = u.pause.bind(u), z.resume = u.resume.bind(u), z.stop = z, z;
}
function Je(e, t = 1 / 0, i) {
  if (t <= 0 || !j(e) || e.__v_skip || (i = i || /* @__PURE__ */ new Map(), (i.get(e) || 0) >= t))
    return e;
  if (i.set(e, t), t--, /* @__PURE__ */ de(e))
    Je(e.value, t, i);
  else if (C(e))
    for (let o = 0; o < e.length; o++)
      Je(e[o], t, i);
  else if (ui(e) || tt(e))
    e.forEach((o) => {
      Je(o, t, i);
    });
  else if (An(e)) {
    for (const o in e)
      Je(e[o], t, i);
    for (const o of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, o) && Je(e[o], t, i);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Jt(e, t, i, o) {
  try {
    return o ? e(...o) : e();
  } catch (n) {
    Ai(n, t, i);
  }
}
function Te(e, t, i, o) {
  if (E(e)) {
    const n = Jt(e, t, i, o);
    return n && Sn(n) && n.catch((s) => {
      Ai(s, t, i, void 0, !0);
    }), n;
  }
  if (C(e)) {
    const n = [];
    for (let s = 0; s < e.length; s++)
      n.push(Te(e[s], t, i, o));
    return n;
  }
}
function Ai(e, t, i, o = !0, n = !1) {
  const s = t ? t.vnode : null, { errorHandler: a, throwUnhandledErrorInProduction: r } = t && t.appContext.config || X;
  if (t) {
    let l = t.parent;
    const d = t.proxy, u = `https://vuejs.org/error-reference/#runtime-${i}`;
    for (; l; ) {
      const m = l.ec;
      if (m && !l.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!n || l.scope.active)) {
        for (let p = 0; p < m.length; p++)
          if (m[p](e, d, u) === !1)
            return;
      }
      l = l.parent;
    }
    if (a) {
      Ie(), Jt(a, null, 10, [
        e,
        d,
        u
      ]), $e();
      return;
    }
  }
  Sa(e, i, s, o, r);
}
function Sa(e, t, i, o = !0, n = !1) {
  if (n)
    throw e;
  console.error(e);
}
const ge = [];
let Oe = -1;
const He = [];
let Ze = null, xt = 0;
const Xn = /* @__PURE__ */ Promise.resolve();
let di = null;
function Jn(e) {
  const t = di || Xn;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Oa(e) {
  let t = Oe + 1, i = ge.length;
  for (; t < i; ) {
    const o = t + i >>> 1, n = ge[o], s = $t(n);
    s < e || s === e && n.flags & 2 ? t = o + 1 : i = o;
  }
  return t;
}
function _o(e) {
  if (!(e.flags & 1)) {
    const t = $t(e), i = ge[ge.length - 1];
    !i || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= $t(i) ? ge.push(e) : ge.splice(Oa(t), 0, e), e.flags |= 1, Yn();
  }
}
function Yn() {
  di || (di = Xn.then(es));
}
function Aa(e) {
  if (!C(e))
    Ze && e.id === -1 ? Ze.splice(xt + 1, 0, e) : e.flags & 1 || (He.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      He.push(e[t]);
  Yn();
}
function Zn(e, t, i, o = Oe + 1) {
  for (; o < ge.length; o++) {
    const n = ge[o];
    if (n && n.flags & 2) {
      if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t))
        continue;
      ge.splice(o, 1), o = e ? o - 1 : Oe, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
    }
  }
}
function Qn(e, t, i = 0) {
  if (He.length) {
    let o = He, n = 0;
    if (t) {
      o = [];
      for (let a = 0; a < He.length; a++) {
        const r = He[a];
        (r.i !== void 0 ? !r.i || r.i.uid < i : t.has(r)) ? He[n++] = r : o.push(r);
      }
    }
    const s = [...new Set(o)].sort((a, r) => $t(a) - $t(r));
    if (He.length = n, Ze) {
      for (let a = 0; a < s.length; a++)
        Ze.push(s[a]);
      return;
    }
    for (Ze = s, xt = 0; xt < Ze.length; xt++) {
      const a = Ze[xt];
      a.flags & 4 && (a.flags &= -2), a.flags & 8 || a(), a.flags &= -2;
    }
    Ze = null, xt = 0;
  }
}
let Vi = !1;
function Ma(e, t) {
  if (Vi) {
    e();
    return;
  }
  const i = t === void 0 ? void 0 : new Set(He);
  e(), Vi = !0;
  try {
    Zn(void 0, t), Qn(void 0, i, t);
  } finally {
    Vi = !1;
  }
}
const $t = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function es(e) {
  try {
    for (Oe = 0; Oe < ge.length; Oe++) {
      const t = ge[Oe];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Jt(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Oe < ge.length; Oe++) {
      const t = ge[Oe];
      t && (t.flags &= -2);
    }
    Oe = -1, ge.length = 0, Qn(), di = null, (ge.length || He.length) && es();
  }
}
let _e = null, ts = null;
function mi(e) {
  const t = _e;
  return _e = e, ts = e && e.type.__scopeId || null, t;
}
function Ta(e, t = _e, i) {
  if (!t || e._n)
    return e;
  const o = (...n) => {
    o._d && gi(-1);
    const s = mi(t), a = pt.length;
    let r;
    try {
      r = e(...n);
    } finally {
      for (let l = pt.length; l > a; l--) Fs();
      mi(s), o._d && gi(1);
    }
    return r;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function Pa(e, t) {
  if (_e === null)
    return e;
  const i = Li(_e), o = e.dirs || (e.dirs = []);
  for (let n = 0; n < t.length; n++) {
    let [s, a, r, l = X] = t[n];
    s && (E(s) && (s = {
      mounted: s,
      updated: s
    }), s.deep && Je(a), o.push({
      dir: s,
      instance: i,
      value: a,
      oldValue: void 0,
      arg: r,
      modifiers: l
    }));
  }
  return e;
}
function ct(e, t, i, o) {
  let n = e;
  if (o === "beforeMount")
    e._mount = e;
  else if (o === "beforeUpdate") {
    const r = t && t._mount;
    r && (r._latest = e, e._mount = r);
  } else if (o === "mounted") {
    const r = e._latest;
    e._mount = e._latest = void 0, r && (n = r, r._mount = void 0);
  }
  const s = n.dirs, a = t && t.dirs;
  for (let r = 0; r < s.length; r++) {
    let l = s[r];
    a ? l.oldValue = a[r].value : o === "mounted" && l.oldValue !== void 0 && (l = ae({}, l, { oldValue: void 0 }));
    let d = l.dir[o];
    d && (Ie(), Te(d, i, 8, [
      e.el,
      l,
      n,
      t
    ]), $e());
  }
}
function Ca(e, t) {
  if (ve) {
    let i = ve.provides;
    const o = ve.parent && ve.parent.provides;
    o === i && (i = ve.provides = Object.create(o)), i[e] = t;
  }
}
function ot(e, t, i = !1) {
  const o = Pr();
  if (o || wt) {
    let n = wt ? wt._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (n && e in n)
      return n[e];
    if (arguments.length > 1)
      return i && E(t) ? t.call(o && o.proxy) : t;
  }
}
const La = /* @__PURE__ */ Symbol.for("v-scx"), Ra = () => ot(La);
function Ni(e, t, i) {
  return is(e, t, i);
}
function is(e, t, i = X) {
  const { immediate: o, deep: n, flush: s, once: a } = i, r = ae({}, i), l = t && o || !t && s !== "post";
  let d;
  if (Ut) {
    if (s === "sync") {
      const b = Ra();
      d = b.__watcherHandles || (b.__watcherHandles = []);
    } else if (!l) {
      const b = () => {
      };
      return b.stop = Ve, b.resume = Ve, b.pause = Ve, b;
    }
  }
  const u = ve;
  r.call = (b, S, T) => Te(b, u, S, T);
  let m = !1;
  s === "post" ? r.scheduler = (b) => {
    b.i = u, he(b, u && u.suspense);
  } : s !== "sync" && (m = !0, r.scheduler = (b, S) => {
    S ? b() : _o(b);
  }), r.augmentJob = (b) => {
    t && (b.flags |= 4), m && (b.flags |= 2, u && (b.id = u.uid, b.i = u));
  };
  const p = Fa(e, t, r);
  return Ut && (d ? d.push(p) : l && p()), p;
}
function Da(e, t, i) {
  const o = this.proxy, n = oe(e) ? e.includes(".") ? os(o, e) : () => o[e] : e.bind(o, o);
  let s;
  E(t) ? s = t : (s = t.handler, i = t);
  const a = Yt(this), r = is(n, s.bind(o), i);
  return a(), r;
}
function os(e, t) {
  const i = t.split(".");
  return () => {
    let o = e;
    for (let n = 0; n < i.length && o; n++)
      o = o[i[n]];
    return o;
  };
}
const Ea = /* @__PURE__ */ Symbol("_vte"), Mi = (e) => e.__isTeleport, Ii = /* @__PURE__ */ Symbol("_leaveCb");
function Ha(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const i of e)
      if (i.type !== Pe) {
        t = i;
        break;
      }
  }
  return t;
}
function ns(e) {
  if (!wo(e))
    return Mi(e.type) && e.children ? Ha(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: i } = e;
  if (i) {
    if (t & 16)
      return i[0];
    if (t & 32 && E(i.default))
      return i.default();
  }
}
function Et(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const i = e.component.subTree;
    Et(
      Mi(i.type) && ns(i) || i,
      t
    );
  } else if (e.shapeFlag & 128) {
    const i = e.suspense;
    if (i) {
      const o = i.isHydrating ? i.pendingBranch : i.activeBranch;
      o && Et(o, t.clone(o));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === ie && C(e.children)) {
    const i = fs(e.children, !1);
    i && Et(i, t);
  }
}
function to(e) {
  if (e.component)
    return to(e.component.subTree);
  if (e.type === ie) {
    const t = C(e.children) && fs(e.children, !1);
    return t ? to(t) : void 0;
  }
  if (e.type !== Pe)
    return e;
}
// @__NO_SIDE_EFFECTS__
function Ti(e, t) {
  return E(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    ae({ name: e.name }, t, { setup: e })
  ) : e;
}
function ss(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function $o(e, t) {
  let i;
  return !!((i = Object.getOwnPropertyDescriptor(e, t)) && !i.configurable);
}
const pi = /* @__PURE__ */ new WeakMap();
function Ht(e, t, i, o, n = !1) {
  if (C(e)) {
    e.forEach(
      (T, Q) => Ht(
        T,
        t && (C(t) ? t[Q] : t),
        i,
        o,
        n
      )
    );
    return;
  }
  if (qt(o) && !n) {
    o.shapeFlag & 512 && o.type.__asyncResolved && o.component.subTree.component && Ht(e, t, i, o.component.subTree);
    return;
  }
  const s = o.shapeFlag & 4 ? Li(o.component) : o.el, a = n ? null : s, { i: r, r: l } = e, d = t && t.r, u = r.refs === X ? r.refs = {} : r.refs, m = r.setupState, p = /* @__PURE__ */ B(m), b = m === X ? Fn : (T) => $o(u, T) ? !1 : I(p, T), S = (T, Q) => !(Q && $o(u, Q));
  if (d != null && d !== l) {
    if (zo(t), oe(d))
      u[d] = null, b(d) && (m[d] = null);
    else if (/* @__PURE__ */ de(d)) {
      const T = t;
      S(d, T.k) && (d.value = null), T.k && (u[T.k] = null);
    }
  }
  if (E(l))
    Jt(l, r, 12, [a, u]);
  else {
    const T = oe(l), Q = /* @__PURE__ */ de(l);
    if (T || Q) {
      const z = () => {
        if (e.f) {
          const q = T ? b(l) ? m[l] : u[l] : S() || !e.k ? l.value : u[e.k];
          if (n)
            C(q) && uo(q, s);
          else if (C(q))
            q.includes(s) || q.push(s);
          else if (T)
            u[l] = [s], b(l) && (m[l] = u[l]);
          else {
            const $ = [s];
            S(l, e.k) && (l.value = $), e.k && (u[e.k] = $);
          }
        } else T ? (u[l] = a, b(l) && (m[l] = a)) : Q && (S(l, e.k) && (l.value = a), e.k && (u[e.k] = a));
      };
      if (a) {
        const q = () => {
          z(), pi.delete(e);
        };
        q.id = -1, pi.set(e, q), he(q, i);
      } else
        zo(e), z();
    }
  }
}
function zo(e) {
  const t = pi.get(e);
  t && (t.flags |= 8, pi.delete(e));
}
ki().requestIdleCallback;
ki().cancelIdleCallback;
const qt = (e) => !!e.type.__asyncLoader, wo = (e) => e.type.__isKeepAlive;
function qa(e, t) {
  as(e, "a", t);
}
function Wa(e, t) {
  as(e, "da", t);
}
function as(e, t, i = ve) {
  const o = e.__wdc || (e.__wdc = () => {
    let n = i;
    for (; n; ) {
      if (n.isDeactivated)
        return;
      n = n.parent;
    }
    return e();
  });
  if (zt(t, o, i), i) {
    let n = i.parent;
    for (; n && n.parent; )
      wo(n.parent.vnode) && Va(o, t, i, n), n = n.parent;
  }
}
function Va(e, t, i, o) {
  const n = zt(
    t,
    e,
    o,
    !0
    /* prepend */
  ), s = zt(
    "um",
    () => uo(o[t], n),
    i
  );
  s.flags = 16;
}
function zt(e, t, i = ve, o = !1) {
  if (i) {
    const n = i[e] || (i[e] = []), s = t.__weh || (t.__weh = (...a) => {
      Ie();
      const r = Yt(i), l = Te(t, i, e, a);
      return r(), $e(), l;
    });
    return o ? n.unshift(s) : n.push(s), s;
  }
}
const Ye = (e) => (t, i = ve) => {
  (!Ut || e === "sp") && zt(e, (...o) => t(...o), i);
}, Na = Ye("bm"), Ia = Ye("m"), $a = Ye(
  "bu"
), za = Ye("u"), Ka = Ye(
  "bum"
), Ba = Ye("um"), ja = Ye(
  "sp"
), Ua = Ye("rtg"), Ga = Ye("rtc");
function Xa(e, t = ve) {
  zt("ec", e, t);
}
const Ja = /* @__PURE__ */ Symbol.for("v-ndc");
function Qe(e, t, i, o) {
  let n;
  const s = i, a = C(e);
  if (a || oe(e)) {
    const r = a && /* @__PURE__ */ it(e);
    let l = !1, d = !1;
    r && (l = !/* @__PURE__ */ we(e), d = /* @__PURE__ */ ze(e), e = Si(e)), n = new Array(e.length);
    for (let u = 0, m = e.length; u < m; u++)
      n[u] = t(
        l ? d ? nt(ke(e[u])) : ke(e[u]) : e[u],
        u,
        void 0,
        s
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      n = [];
    else {
      n = new Array(e);
      for (let r = 0; r < e; r++)
        n[r] = t(r + 1, r, void 0, s);
    }
  else if (j(e))
    if (e[Symbol.iterator])
      n = Array.from(
        e,
        (r, l) => t(r, l, void 0, s)
      );
    else {
      const r = Object.keys(e);
      n = new Array(r.length);
      for (let l = 0, d = r.length; l < d; l++) {
        const u = r[l];
        n[l] = t(e[u], u, l, s);
      }
    }
  else
    n = [];
  return n;
}
const io = (e) => e ? Ts(e) ? Li(e) : io(e.parent) : null, Wt = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ ae(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => io(e.parent),
    $root: (e) => io(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => ls(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      _o(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Jn.bind(e.proxy)),
    $watch: (e) => Da.bind(e)
  })
), $i = (e, t) => e !== X && !e.__isScriptSetup && I(e, t), Ya = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: i, setupState: o, data: n, props: s, accessCache: a, type: r, appContext: l } = e;
    if (t[0] !== "$") {
      const p = a[t];
      if (p !== void 0)
        switch (p) {
          case 1:
            return o[t];
          case 2:
            return n[t];
          case 4:
            return i[t];
          case 3:
            return s[t];
        }
      else {
        if ($i(o, t))
          return a[t] = 1, o[t];
        if (n !== X && I(n, t))
          return a[t] = 2, n[t];
        if (I(s, t))
          return a[t] = 3, s[t];
        if (i !== X && I(i, t))
          return a[t] = 4, i[t];
        oo && (a[t] = 0);
      }
    }
    const d = Wt[t];
    let u, m;
    if (d)
      return t === "$attrs" && ue(e.attrs, "get", ""), d(e);
    if (
      // css module (injected by vue-loader)
      (u = r.__cssModules) && (u = u[t])
    )
      return u;
    if (i !== X && I(i, t))
      return a[t] = 4, i[t];
    if (
      // global properties
      m = l.config.globalProperties, I(m, t)
    )
      return m[t];
  },
  set({ _: e }, t, i) {
    const { data: o, setupState: n, ctx: s } = e;
    return $i(n, t) ? (n[t] = i, !0) : o !== X && I(o, t) ? (o[t] = i, !0) : I(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (s[t] = i, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: i, ctx: o, appContext: n, props: s, type: a }
  }, r) {
    let l;
    return !!(i[r] || e !== X && r[0] !== "$" && I(e, r) || $i(t, r) || I(s, r) || I(o, r) || I(Wt, r) || I(n.config.globalProperties, r) || (l = a.__cssModules) && l[r]);
  },
  defineProperty(e, t, i) {
    return i.get != null ? e._.accessCache[t] = 0 : I(i, "value") && this.set(e, t, i.value, null), Reflect.defineProperty(e, t, i);
  }
};
function Ko(e) {
  return C(e) ? e.reduce(
    (t, i) => (t[i] = null, t),
    {}
  ) : e;
}
let oo = !0;
function Za(e) {
  const t = ls(e), i = e.proxy, o = e.ctx;
  oo = !1, t.beforeCreate && Bo(t.beforeCreate, e, "bc");
  const {
    // state
    data: n,
    computed: s,
    methods: a,
    watch: r,
    provide: l,
    inject: d,
    // lifecycle
    created: u,
    beforeMount: m,
    mounted: p,
    beforeUpdate: b,
    updated: S,
    activated: T,
    deactivated: Q,
    beforeDestroy: z,
    beforeUnmount: q,
    destroyed: $,
    unmounted: M,
    render: ee,
    renderTracked: P,
    renderTriggered: W,
    errorCaptured: te,
    serverPrefetch: Ce,
    // public API
    expose: Ke,
    inheritAttrs: at,
    // assets
    components: gt,
    directives: vt,
    filters: St
  } = t;
  if (d && Qa(d, o, null), a)
    for (const Z in a) {
      const J = a[Z];
      E(J) && (o[Z] = J.bind(i));
    }
  if (n) {
    const Z = n.call(i, i);
    j(Z) && (e.data = /* @__PURE__ */ Oi(Z));
  }
  if (oo = !0, s)
    for (const Z in s) {
      const J = s[Z], rt = E(J) ? J.bind(i, i) : E(J.get) ? J.get.bind(i, i) : Ve, ei = !E(J) && E(J.set) ? J.set.bind(i) : Ve, lt = se({
        get: rt,
        set: ei
      });
      Object.defineProperty(o, Z, {
        enumerable: !0,
        configurable: !0,
        get: () => lt.value,
        set: (Fe) => lt.value = Fe
      });
    }
  if (r)
    for (const Z in r)
      rs(r[Z], o, i, Z);
  if (l) {
    const Z = E(l) ? l.call(i) : l;
    Reflect.ownKeys(Z).forEach((J) => {
      Ca(J, Z[J]);
    });
  }
  u && Bo(u, e, "c");
  function me(Z, J) {
    C(J) ? J.forEach((rt) => Z(rt.bind(i))) : J && Z(J.bind(i));
  }
  if (me(Na, m), me(Ia, p), me($a, b), me(za, S), me(qa, T), me(Wa, Q), me(Xa, te), me(Ga, P), me(Ua, W), me(Ka, q), me(Ba, M), me(ja, Ce), C(Ke))
    if (Ke.length) {
      const Z = e.exposed || (e.exposed = {});
      Ke.forEach((J) => {
        Object.defineProperty(Z, J, {
          get: () => i[J],
          set: (rt) => i[J] = rt,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  ee && e.render === Ve && (e.render = ee), at != null && (e.inheritAttrs = at), gt && (e.components = gt), vt && (e.directives = vt), Ce && ss(e);
}
function Qa(e, t, i = Ve) {
  C(e) && (e = no(e));
  for (const o in e) {
    const n = e[o];
    let s;
    j(n) ? "default" in n ? s = ot(
      n.from || o,
      n.default,
      !0
    ) : s = ot(n.from || o) : s = ot(n), /* @__PURE__ */ de(s) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => s.value,
      set: (a) => s.value = a
    }) : t[o] = s;
  }
}
function Bo(e, t, i) {
  Te(
    C(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    i
  );
}
function rs(e, t, i, o) {
  let n = o.includes(".") ? os(i, o) : () => i[o];
  if (oe(e)) {
    const s = t[e];
    E(s) && Ni(n, s);
  } else if (E(e))
    Ni(n, e.bind(i));
  else if (j(e))
    if (C(e))
      e.forEach((s) => rs(s, t, i, o));
    else {
      const s = E(e.handler) ? e.handler.bind(i) : t[e.handler];
      E(s) && Ni(n, s, e);
    }
}
function ls(e) {
  const t = e.type, { mixins: i, extends: o } = t, {
    mixins: n,
    optionsCache: s,
    config: { optionMergeStrategies: a }
  } = e.appContext, r = s.get(t);
  let l;
  return r ? l = r : !n.length && !i && !o ? l = t : (l = {}, n.length && n.forEach(
    (d) => hi(l, d, a, !0)
  ), hi(l, t, a)), j(t) && s.set(t, l), l;
}
function hi(e, t, i, o = !1) {
  const { mixins: n, extends: s } = t;
  s && hi(e, s, i, !0), n && n.forEach(
    (a) => hi(e, a, i, !0)
  );
  for (const a in t)
    if (!(o && a === "expose")) {
      const r = er[a] || i && i[a];
      e[a] = r ? r(e[a], t[a]) : t[a];
    }
  return e;
}
const er = {
  data: jo,
  props: Uo,
  emits: Uo,
  // objects
  methods: Pt,
  computed: Pt,
  // lifecycle
  beforeCreate: pe,
  created: pe,
  beforeMount: pe,
  mounted: pe,
  beforeUpdate: pe,
  updated: pe,
  beforeDestroy: pe,
  beforeUnmount: pe,
  destroyed: pe,
  unmounted: pe,
  activated: pe,
  deactivated: pe,
  errorCaptured: pe,
  serverPrefetch: pe,
  // assets
  components: Pt,
  directives: Pt,
  // watch
  watch: ir,
  // provide / inject
  provide: jo,
  inject: tr
};
function jo(e, t) {
  return t ? e ? function() {
    return ae(
      E(e) ? e.call(this, this) : e,
      E(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function tr(e, t) {
  return Pt(no(e), no(t));
}
function no(e) {
  if (C(e)) {
    const t = {};
    for (let i = 0; i < e.length; i++)
      t[e[i]] = e[i];
    return t;
  }
  return e;
}
function pe(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Pt(e, t) {
  return e ? ae(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Uo(e, t) {
  return e ? C(e) && C(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : ae(
    /* @__PURE__ */ Object.create(null),
    Ko(e),
    Ko(t ?? {})
  ) : t;
}
function ir(e, t) {
  if (!e) return t;
  if (!t) return e;
  const i = ae(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    i[o] = pe(e[o], t[o]);
  return i;
}
function cs() {
  return {
    app: null,
    config: {
      isNativeTag: Fn,
      performance: !1,
      globalProperties: {},
      optionMergeStrategies: {},
      errorHandler: void 0,
      warnHandler: void 0,
      compilerOptions: {}
    },
    mixins: [],
    components: {},
    directives: {},
    provides: /* @__PURE__ */ Object.create(null),
    optionsCache: /* @__PURE__ */ new WeakMap(),
    propsCache: /* @__PURE__ */ new WeakMap(),
    emitsCache: /* @__PURE__ */ new WeakMap()
  };
}
let or = 0;
function nr(e, t) {
  return function(o, n = null) {
    E(o) || (o = ae({}, o)), n != null && !j(n) && (n = null);
    const s = cs(), a = /* @__PURE__ */ new WeakSet(), r = [];
    let l = !1;
    const d = s.app = {
      _uid: or++,
      _component: o,
      _props: n,
      _container: null,
      _context: s,
      _instance: null,
      version: qr,
      get config() {
        return s.config;
      },
      set config(u) {
      },
      use(u, ...m) {
        return a.has(u) || (u && E(u.install) ? (a.add(u), u.install(d, ...m)) : E(u) && (a.add(u), u(d, ...m))), d;
      },
      mixin(u) {
        return s.mixins.includes(u) || s.mixins.push(u), d;
      },
      component(u, m) {
        return m ? (s.components[u] = m, d) : s.components[u];
      },
      directive(u, m) {
        return m ? (s.directives[u] = m, d) : s.directives[u];
      },
      mount(u, m, p) {
        if (!l) {
          const b = d._ceVNode || fe(o, n);
          return b.appContext = s, p === !0 ? p = "svg" : p === !1 && (p = void 0), e(b, u, p), l = !0, d._container = u, u.__vue_app__ = d, Li(b.component);
        }
      },
      onUnmount(u) {
        r.push(u);
      },
      unmount() {
        l && (Te(
          r,
          d._instance,
          16
        ), e(null, d._container), delete d._container.__vue_app__);
      },
      provide(u, m) {
        return s.provides[u] = m, d;
      },
      runWithContext(u) {
        const m = wt;
        wt = d;
        try {
          return u();
        } finally {
          wt = m;
        }
      }
    };
    return d;
  };
}
let wt = null;
const sr = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Ae(t)}Modifiers`] || e[`${st(t)}Modifiers`];
function ar(e, t, ...i) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || X;
  let n = i;
  const s = t.startsWith("update:"), a = s && sr(o, t.slice(7));
  a && (a.trim && (n = i.map((u) => oe(u) ? u.trim() : u)), a.number && (n = n.map(mo)));
  let r, l = o[r = Di(t)] || // also try camelCase event handler (#2249)
  o[r = Di(Ae(t))];
  !l && s && (l = o[r = Di(st(t))]), l && Te(
    l,
    e,
    6,
    n
  );
  const d = o[r + "Once"];
  if (d) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[r])
      return;
    e.emitted[r] = !0, Te(
      d,
      e,
      6,
      n
    );
  }
}
const rr = /* @__PURE__ */ new WeakMap();
function us(e, t, i = !1) {
  const o = i ? rr : t.emitsCache, n = o.get(e);
  if (n !== void 0)
    return n;
  const s = e.emits;
  let a = {}, r = !1;
  if (!E(e)) {
    const l = (d) => {
      const u = us(d, t, !0);
      u && (r = !0, ae(a, u));
    };
    !i && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !s && !r ? (j(e) && o.set(e, null), null) : (C(s) ? s.forEach((l) => a[l] = null) : ae(a, s), j(e) && o.set(e, a), a);
}
function Pi(e, t) {
  return !e || !xi(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), I(e, t[0].toLowerCase() + t.slice(1)) || I(e, st(t)) || I(e, t));
}
function Go(e) {
  const {
    type: t,
    vnode: i,
    proxy: o,
    withProxy: n,
    propsOptions: [s],
    slots: a,
    attrs: r,
    emit: l,
    render: d,
    renderCache: u,
    props: m,
    data: p,
    setupState: b,
    ctx: S,
    inheritAttrs: T
  } = e, Q = mi(e);
  let z, q;
  try {
    if (i.shapeFlag & 4) {
      const M = n || o, ee = M;
      z = qe(
        d.call(
          ee,
          M,
          u,
          m,
          b,
          p,
          S
        )
      ), q = r;
    } else {
      const M = t;
      z = qe(
        M.length > 1 ? M(
          m,
          { attrs: r, slots: a, emit: l }
        ) : M(
          m,
          null
        )
      ), q = t.props ? r : lr(r);
    }
  } catch (M) {
    pt.length = 0, Ai(M, e, 1), z = fe(Pe);
  }
  let $ = z;
  if (q && T !== !1) {
    const M = Object.keys(q), { shapeFlag: ee } = $;
    M.length && ee & 7 && (s && M.some(_i) && (q = cr(
      q,
      s
    )), $ = kt($, q, !1, !0));
  }
  if (i.dirs && ($ = kt($, null, !1, !0), $.dirs = $.dirs ? $.dirs.concat(i.dirs) : i.dirs), i.transition) {
    const M = Mi($.type) && ns($) || $;
    Et(M, i.transition);
  }
  return z = $, mi(Q), z;
}
function fs(e, t = !0) {
  let i;
  for (let o = 0; o < e.length; o++) {
    const n = e[o];
    if (Bt(n)) {
      if (n.type !== Pe || n.children === "v-if") {
        if (i)
          return;
        i = n;
      }
    } else
      return;
  }
  return i;
}
const lr = (e) => {
  let t;
  for (const i in e)
    (i === "class" || i === "style" || xi(i)) && ((t || (t = {}))[i] = e[i]);
  return t;
}, cr = (e, t) => {
  const i = {};
  for (const o in e)
    (!_i(o) || !(o.slice(9) in t)) && (i[o] = e[o]);
  return i;
};
function ur(e, t, i) {
  const { props: o, children: n, component: s } = e, { props: a, children: r, patchFlag: l } = t, d = s.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (i && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return o ? Xo(o, a, d) : !!a;
    if (l & 8) {
      const u = t.dynamicProps;
      for (let m = 0; m < u.length; m++) {
        const p = u[m];
        if (ds(a, o, p) && !Pi(d, p))
          return !0;
      }
    }
  } else
    return (n || r) && (!r || !r.$stable) ? !0 : o === a ? !1 : o ? a ? Xo(o, a, d) : !0 : !!a;
  return !1;
}
function Xo(e, t, i) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let n = 0; n < o.length; n++) {
    const s = o[n];
    if (!I(e, s) || ds(t, e, s) && !Pi(i, s))
      return !0;
  }
  return !1;
}
function ds(e, t, i) {
  const o = e[i], n = t[i];
  return i === "style" && j(o) && j(n) ? !Fi(o, n) : o !== n;
}
function fr({ vnode: e, parent: t, suspense: i }, o) {
  for (; t; ) {
    const n = t.subTree;
    if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = o, e = n), n === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  i && i.activeBranch === e && (i.vnode.el = o);
}
const ms = {}, ps = () => Object.create(ms), hs = (e) => Object.getPrototypeOf(e) === ms;
function dr(e, t, i, o = !1) {
  const n = {}, s = ps();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), gs(e, t, n, s);
  for (const a in e.propsOptions[0])
    a in n || (n[a] = void 0);
  i ? e.props = o ? n : /* @__PURE__ */ ga(n) : e.type.props ? e.props = n : e.props = s, e.attrs = s;
}
function mr(e, t, i, o) {
  const {
    props: n,
    attrs: s,
    vnode: { patchFlag: a }
  } = e, r = /* @__PURE__ */ B(n), [l] = e.propsOptions;
  let d = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (o || a > 0) && !(a & 16)
  ) {
    if (a & 8) {
      const u = e.vnode.dynamicProps;
      for (let m = 0; m < u.length; m++) {
        let p = u[m];
        if (Pi(e.emitsOptions, p))
          continue;
        const b = t[p];
        if (l)
          if (I(s, p))
            b !== s[p] && (s[p] = b, d = !0);
          else {
            const S = Ae(p);
            n[S] = so(
              l,
              r,
              S,
              b,
              e,
              !1
            );
          }
        else
          b !== s[p] && (s[p] = b, d = !0);
      }
    }
  } else {
    gs(e, t, n, s) && (d = !0);
    let u;
    for (const m in r)
      (!t || // for camelCase
      !I(t, m) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((u = st(m)) === m || !I(t, u))) && (l ? i && // for camelCase
      (i[m] !== void 0 || // for kebab-case
      i[u] !== void 0) && (n[m] = so(
        l,
        r,
        m,
        void 0,
        e,
        !0
      )) : delete n[m]);
    if (s !== r)
      for (const m in s)
        (!t || !I(t, m)) && (delete s[m], d = !0);
  }
  d && Xe(e.attrs, "set", "");
}
function gs(e, t, i, o) {
  const [n, s] = e.propsOptions;
  let a = !1, r;
  if (t)
    for (let l in t) {
      if (Lt(l))
        continue;
      const d = t[l];
      let u;
      n && I(n, u = Ae(l)) ? !s || !s.includes(u) ? i[u] = d : (r || (r = {}))[u] = d : Pi(e.emitsOptions, l) || (!(l in o) || d !== o[l]) && (o[l] = d, a = !0);
    }
  if (s) {
    const l = /* @__PURE__ */ B(i), d = r || X;
    for (let u = 0; u < s.length; u++) {
      const m = s[u];
      i[m] = so(
        n,
        l,
        m,
        d[m],
        e,
        !I(d, m)
      );
    }
  }
  return a;
}
function so(e, t, i, o, n, s) {
  const a = e[i];
  if (a != null) {
    const r = I(a, "default");
    if (r && o === void 0) {
      const l = a.default;
      if (a.type !== Function && !a.skipFactory && E(l)) {
        const { propsDefaults: d } = n;
        if (i in d)
          o = d[i];
        else {
          const u = Yt(n);
          o = d[i] = l.call(
            null,
            t
          ), u();
        }
      } else
        o = l;
      n.ce && n.ce._setProp(i, o);
    }
    a[
      0
      /* shouldCast */
    ] && (s && !r ? o = !1 : a[
      1
      /* shouldCastTrue */
    ] && (o === "" || o === st(i)) && (o = !0));
  }
  return o;
}
const pr = /* @__PURE__ */ new WeakMap();
function vs(e, t, i = !1) {
  const o = i ? pr : t.propsCache, n = o.get(e);
  if (n)
    return n;
  const s = e.props, a = {}, r = [];
  let l = !1;
  if (!E(e)) {
    const u = (m) => {
      l = !0;
      const [p, b] = vs(m, t, !0);
      ae(a, p), b && r.push(...b);
    };
    !i && t.mixins.length && t.mixins.forEach(u), e.extends && u(e.extends), e.mixins && e.mixins.forEach(u);
  }
  if (!s && !l)
    return j(e) && o.set(e, dt), dt;
  if (C(s))
    for (let u = 0; u < s.length; u++) {
      const m = Ae(s[u]);
      Jo(m) && (a[m] = X);
    }
  else if (s)
    for (const u in s) {
      const m = Ae(u);
      if (Jo(m)) {
        const p = s[u], b = a[m] = C(p) || E(p) ? { type: p } : ae({}, p), S = b.type;
        let T = !1, Q = !0;
        if (C(S))
          for (let z = 0; z < S.length; ++z) {
            const q = S[z], $ = E(q) && q.name;
            if ($ === "Boolean") {
              T = !0;
              break;
            } else $ === "String" && (Q = !1);
          }
        else
          T = E(S) && S.name === "Boolean";
        b[
          0
          /* shouldCast */
        ] = T, b[
          1
          /* shouldCastTrue */
        ] = Q, (T || I(b, "default")) && r.push(m);
      }
    }
  const d = [a, r];
  return j(e) && o.set(e, d), d;
}
function Jo(e) {
  return e[0] !== "$" && !Lt(e);
}
const ko = (e) => e === "_" || e === "_ctx" || e === "$stable", Fo = (e) => C(e) ? e.map(qe) : [qe(e)], hr = (e, t, i) => {
  if (t._n)
    return t;
  const o = Ta((...n) => Fo(t(...n)), i);
  return o._c = !1, o;
}, ys = (e, t, i) => {
  const o = e._ctx;
  for (const n in e) {
    if (ko(n)) continue;
    const s = e[n];
    if (E(s))
      t[n] = hr(n, s, o);
    else if (s != null) {
      const a = Fo(s);
      t[n] = () => a;
    }
  }
}, bs = (e, t) => {
  const i = Fo(t);
  e.slots.default = () => i;
}, xs = (e, t, i) => {
  for (const o in t)
    (i || !ko(o)) && (e[o] = t[o]);
}, gr = (e, t, i) => {
  const o = e.slots = ps();
  if (e.vnode.shapeFlag & 32) {
    const n = t._;
    n ? (xs(o, t, i), i && Tn(o, "_", n, !0)) : ys(t, o);
  } else t && bs(e, t);
}, vr = (e, t, i) => {
  const { vnode: o, slots: n } = e;
  let s = !0, a = X;
  if (o.shapeFlag & 32) {
    const r = t._;
    r ? i && r === 1 ? s = !1 : xs(n, t, i) : (s = !t.$stable, ys(t, n)), a = t;
  } else t && (bs(e, t), a = { default: 1 });
  if (s)
    for (const r in n)
      !ko(r) && a[r] == null && delete n[r];
}, he = kr;
function yr(e) {
  return br(e);
}
function br(e, t) {
  const i = ki();
  i.__VUE__ = !0;
  const {
    insert: o,
    remove: n,
    patchProp: s,
    createElement: a,
    createText: r,
    createComment: l,
    setText: d,
    setElementText: u,
    parentNode: m,
    nextSibling: p,
    setScopeId: b = Ve,
    insertStaticContent: S
  } = e, T = (c, f, h, x = null, g = null, y = null, k = void 0, w = null, _ = !!f.dynamicChildren) => {
    if (c === f)
      return;
    c && !Tt(c, f) && (x = ti(c), Fe(c, g, y, !0), c = null), f.patchFlag === -2 && (_ = !1, f.dynamicChildren = null), f.dynamicChildren && c && c.dynamicChildren && c.dynamicChildren.hasOnce && (f.dynamicChildren === dt && (f.dynamicChildren = []), f.dynamicChildren.hasOnce = !0);
    const { type: v, ref: O, shapeFlag: F } = f;
    switch (v) {
      case Ci:
        Q(c, f, h, x);
        break;
      case Pe:
        z(c, f, h, x);
        break;
      case Ki:
        c == null && q(f, h, x, k);
        break;
      case ie:
        gt(
          c,
          f,
          h,
          x,
          g,
          y,
          k,
          w,
          _
        );
        break;
      default:
        F & 1 ? ee(
          c,
          f,
          h,
          x,
          g,
          y,
          k,
          w,
          _
        ) : F & 6 ? vt(
          c,
          f,
          h,
          x,
          g,
          y,
          k,
          w,
          _
        ) : (F & 64 || F & 128) && v.process(
          c,
          f,
          h,
          x,
          g,
          y,
          k,
          w,
          _,
          At
        );
    }
    O != null && g ? Ht(O, c && c.ref, y, f || c, !f) : O == null && c && c.ref != null && Ht(c.ref, null, y, c, !0);
  }, Q = (c, f, h, x) => {
    if (c == null)
      o(
        f.el = r(f.children),
        h,
        x
      );
    else {
      const g = f.el = c.el;
      f.children !== c.children && d(g, f.children);
    }
  }, z = (c, f, h, x) => {
    c == null ? o(
      f.el = l(f.children || ""),
      h,
      x
    ) : f.el = c.el;
  }, q = (c, f, h, x) => {
    [c.el, c.anchor] = S(
      c.children,
      f,
      h,
      x,
      c.el,
      c.anchor
    );
  }, $ = ({ el: c, anchor: f }, h, x) => {
    let g;
    for (; c && c !== f; )
      g = p(c), o(c, h, x), c = g;
    o(f, h, x);
  }, M = ({ el: c, anchor: f }) => {
    let h;
    for (; c && c !== f; )
      h = p(c), n(c), c = h;
    n(f);
  }, ee = (c, f, h, x, g, y, k, w, _) => {
    if (f.type === "svg" ? k = "svg" : f.type === "math" && (k = "mathml"), c == null)
      P(
        f,
        h,
        x,
        g,
        y,
        k,
        w,
        _
      );
    else {
      const v = c.el && c.el._isVueCE ? c.el : null;
      try {
        v && v._beginPatch(), Ce(
          c,
          f,
          g,
          y,
          k,
          w,
          _
        );
      } finally {
        v && v._endPatch();
      }
    }
  }, P = (c, f, h, x, g, y, k, w) => {
    let _, v;
    const { props: O, shapeFlag: F, transition: A, dirs: L } = c;
    if (_ = c.el = a(
      c.type,
      y,
      O && O.is,
      O
    ), F & 8 ? u(_, c.children) : F & 16 && te(
      c.children,
      _,
      null,
      x,
      g,
      zi(c, y),
      k,
      w
    ), L && ct(c, null, x, "created"), W(_, c, c.scopeId, k, x), O) {
      for (const G in O)
        G !== "value" && !Lt(G) && s(_, G, null, O[G], y, x);
      "value" in O && s(_, "value", null, O.value, y), (v = O.onVnodeBeforeMount) && De(v, x, c);
    }
    L && ct(c, null, x, "beforeMount");
    const V = xr(g, A);
    V ? A.beforeEnter(_) : A && !A.persisted && (_[wr] = !0), o(_, f, h), ((v = O && O.onVnodeMounted) || V || L) && he(() => {
      try {
        v && De(v, x, c), V && A.enter(_), L && ct(c, null, x, "mounted");
      } finally {
      }
    }, g);
  }, W = (c, f, h, x, g) => {
    if (h && b(c, h), x)
      for (let y = 0; y < x.length; y++)
        b(c, x[y]);
    if (g) {
      let y = g.subTree;
      if (f === y || ks(y.type) && (y.ssContent === f || y.ssFallback === f)) {
        const k = g.vnode;
        W(
          c,
          k,
          k.scopeId,
          k.slotScopeIds,
          g.parent
        );
      }
    }
  }, te = (c, f, h, x, g, y, k, w, _ = 0) => {
    for (let v = _; v < c.length; v++) {
      const O = c[v] = w ? Ge(c[v]) : qe(c[v]);
      T(
        null,
        O,
        f,
        h,
        x,
        g,
        y,
        k,
        w
      );
    }
  }, Ce = (c, f, h, x, g, y, k) => {
    const w = f.el = c.el;
    let { patchFlag: _, dynamicChildren: v, dirs: O } = f;
    _ |= c.patchFlag & 16;
    const F = c.props || X, A = f.props || X;
    let L;
    if (h && ut(h, !1), (L = A.onVnodeBeforeUpdate) && De(L, h, f, c), O && ct(f, c, h, "beforeUpdate"), h && ut(h, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    v && (!c.dynamicChildren || c.dynamicChildren.length !== v.length) && (_ = 0, k = !1, v = null), (F.innerHTML && A.innerHTML == null || F.textContent && A.textContent == null) && u(w, ""), v ? Ke(
      c.dynamicChildren,
      v,
      w,
      h,
      x,
      zi(f, g),
      y
    ) : k || J(
      c,
      f,
      w,
      null,
      h,
      x,
      zi(f, g),
      y,
      !1
    ), _ > 0) {
      if (_ & 16)
        at(w, F, A, h, g);
      else if (_ & 2 && F.class !== A.class && s(w, "class", null, A.class, g), _ & 4 && s(w, "style", F.style, A.style, g), _ & 8) {
        const V = f.dynamicProps;
        for (let G = 0; G < V.length; G++) {
          const U = V[G], ne = F[U], le = A[U];
          (le !== ne || U === "value") && s(w, U, ne, le, g, h);
        }
      }
      _ & 1 && c.children !== f.children && u(w, f.children);
    } else !k && v == null && at(w, F, A, h, g);
    ((L = A.onVnodeUpdated) || O) && he(() => {
      L && De(L, h, f, c), O && ct(f, c, h, "updated");
    }, x);
  }, Ke = (c, f, h, x, g, y, k) => {
    for (let w = 0; w < f.length; w++) {
      const _ = c[w], v = f[w], O = _.el || Vt(_), F = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        O && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (_.type === ie || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Tt(_, v) || // - In the case of a component, it could contain anything.
        _.shapeFlag & 198) ? m(O) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          h
        )
      );
      T(
        _,
        v,
        F,
        null,
        x,
        g,
        y,
        k,
        !0
      );
    }
  }, at = (c, f, h, x, g) => {
    if (f !== h) {
      if (f !== X)
        for (const y in f)
          !Lt(y) && !(y in h) && s(
            c,
            y,
            f[y],
            null,
            g,
            x
          );
      for (const y in h) {
        if (Lt(y)) continue;
        const k = h[y], w = f[y];
        k !== w && y !== "value" && s(c, y, w, k, g, x);
      }
      "value" in h && s(c, "value", f.value, h.value, g);
    }
  }, gt = (c, f, h, x, g, y, k, w, _) => {
    const v = f.el = c ? c.el : r(""), O = f.anchor = c ? c.anchor : r("");
    let { patchFlag: F, dynamicChildren: A, slotScopeIds: L } = f;
    L && (w = w ? w.concat(L) : L), c == null ? (o(v, h, x), o(O, h, x), te(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      f.children || [],
      h,
      O,
      g,
      y,
      k,
      w,
      _
    )) : F > 0 && F & 64 && A && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    c.dynamicChildren && c.dynamicChildren.length === A.length ? (Ke(
      c.dynamicChildren,
      A,
      h,
      g,
      y,
      k,
      w
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (f.key != null || g && f === g.subTree) && _s(
      c,
      f,
      !0
      /* shallow */
    )) : J(
      c,
      f,
      h,
      O,
      g,
      y,
      k,
      w,
      _
    );
  }, vt = (c, f, h, x, g, y, k, w, _) => {
    f.slotScopeIds = w, c == null ? f.shapeFlag & 512 ? g.ctx.activate(
      f,
      h,
      x,
      k,
      _
    ) : St(
      f,
      h,
      x,
      g,
      y,
      k,
      _
    ) : Ao(c, f, _);
  }, St = (c, f, h, x, g, y, k) => {
    const w = c.component = Tr(
      c,
      x,
      g
    );
    if (wo(c) && (w.ctx.renderer = At), Cr(w, !1, k), w.asyncDep) {
      if (g && g.registerDep(
        w,
        me,
        k,
        y
      ), !c.el) {
        const _ = w.subTree = fe(Pe);
        z(null, _, f, h), c.placeholder = _.el;
      }
    } else
      me(
        w,
        c,
        f,
        h,
        g,
        y,
        k
      );
  }, Ao = (c, f, h) => {
    const x = f.component = c.component;
    if (ur(c, f, h))
      if (x.asyncDep && !x.asyncResolved) {
        f.el = c.el, f.placeholder = c.placeholder, Z(x, f, h);
        return;
      } else
        x.next = f, x.update();
    else
      f.el = c.el, f.placeholder = c.placeholder, x.vnode = f;
  }, me = (c, f, h, x, g, y, k) => {
    const w = () => {
      if (c.isMounted) {
        let { next: F, bu: A, u: L, parent: V, vnode: G } = c;
        {
          const Le = ws(c);
          if (Le) {
            F && (F.el = G.el, Z(c, F, k)), Le.asyncDep.then(() => {
              const Be = () => {
                c.job.flags & 8 || (g && g.pendingBranch ? he(Be, g) : v());
              };
              Be.flags = 48, he(Be, g);
            });
            return;
          }
        }
        let U = F, ne;
        ut(c, !1), F ? (F.el = G.el, Z(c, F, k)) : F = G, A && li(A), (ne = F.props && F.props.onVnodeBeforeUpdate) && De(ne, V, F, G), ut(c, !0);
        const le = Go(c), Se = c.subTree;
        c.subTree = le, T(
          Se,
          le,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          m(
            Se.el || Vt(Se)
          ),
          // anchor may have changed if it's in a fragment
          ti(Se),
          c,
          g,
          y
        ), F.el = le.el, U === null && fr(c, le.el), L && he(L, g), (ne = F.props && F.props.onVnodeUpdated) && he(
          () => De(ne, V, F, G),
          g
        );
      } else {
        let F;
        const { el: A, props: L } = f, { bm: V, m: G, parent: U, root: ne, type: le } = c, Se = qt(f);
        ut(c, !1), V && li(V), !Se && (F = L && L.onVnodeBeforeMount) && De(F, U, f), ut(c, !0);
        {
          ne.ce && ne.ce._hasShadowRoot() && ne.ce._injectChildStyle(
            le,
            c.parent ? c.parent.type : void 0
          );
          const Le = c.subTree = Go(c);
          T(
            null,
            Le,
            h,
            x,
            c,
            g,
            y
          ), f.el = Le.el;
        }
        if (G && he(G, g), !Se && (F = L && L.onVnodeMounted)) {
          const Le = f;
          he(
            () => De(F, U, Le),
            g
          );
        }
        (f.shapeFlag & 256 || U && qt(U.vnode) && U.vnode.shapeFlag & 256) && c.a && he(c.a, g), c.isMounted = !0, f = h = x = null;
      }
    };
    c.scope.on();
    const _ = c.effect = new Rn(w);
    c.scope.off();
    const v = c.update = _.run.bind(_), O = c.job = _.runIfDirty.bind(_);
    O.i = c, O.id = c.uid, _.scheduler = () => _o(O), ut(c, !0), v();
  }, Z = (c, f, h) => {
    f.component = c;
    const x = c.vnode.props;
    c.vnode = f, c.next = null, mr(c, f.props, x, h), vr(c, f.children, h), Ie(), Zn(c), $e();
  }, J = (c, f, h, x, g, y, k, w, _ = !1) => {
    const v = c && c.children, O = c ? c.shapeFlag : 0, F = f.children, { patchFlag: A, shapeFlag: L } = f;
    if (A > 0) {
      if (A & 128) {
        ei(
          v,
          F,
          h,
          x,
          g,
          y,
          k,
          w,
          _
        );
        return;
      } else if (A & 256) {
        rt(
          v,
          F,
          h,
          x,
          g,
          y,
          k,
          w,
          _
        );
        return;
      }
    }
    L & 8 ? (O & 16 && Ot(v, g, y), F !== v && u(h, F)) : O & 16 ? L & 16 ? ei(
      v,
      F,
      h,
      x,
      g,
      y,
      k,
      w,
      _
    ) : Ot(v, g, y, !0) : (O & 8 && u(h, ""), L & 16 && te(
      F,
      h,
      x,
      g,
      y,
      k,
      w,
      _
    ));
  }, rt = (c, f, h, x, g, y, k, w, _) => {
    c = c || dt, f = f || dt;
    const v = c.length, O = f.length, F = Math.min(v, O);
    let A;
    for (A = 0; A < F; A++) {
      const L = f[A] = _ ? Ge(f[A]) : qe(f[A]);
      T(
        c[A],
        L,
        h,
        null,
        g,
        y,
        k,
        w,
        _
      );
    }
    v > O ? Ot(
      c,
      g,
      y,
      !0,
      !1,
      F
    ) : te(
      f,
      h,
      x,
      g,
      y,
      k,
      w,
      _,
      F
    );
  }, ei = (c, f, h, x, g, y, k, w, _) => {
    let v = 0;
    const O = f.length;
    let F = c.length - 1, A = O - 1;
    for (; v <= F && v <= A; ) {
      const L = c[v], V = f[v] = _ ? Ge(f[v]) : qe(f[v]);
      if (Tt(L, V))
        T(
          L,
          V,
          h,
          null,
          g,
          y,
          k,
          w,
          _
        );
      else
        break;
      v++;
    }
    for (; v <= F && v <= A; ) {
      const L = c[F], V = f[A] = _ ? Ge(f[A]) : qe(f[A]);
      if (Tt(L, V))
        T(
          L,
          V,
          h,
          null,
          g,
          y,
          k,
          w,
          _
        );
      else
        break;
      F--, A--;
    }
    if (v > F) {
      if (v <= A) {
        const L = A + 1, V = L < O ? f[L].el : x;
        for (; v <= A; )
          T(
            null,
            f[v] = _ ? Ge(f[v]) : qe(f[v]),
            h,
            V,
            g,
            y,
            k,
            w,
            _
          ), v++;
      }
    } else if (v > A)
      for (; v <= F; )
        Fe(c[v], g, y, !0), v++;
    else {
      const L = v, V = v, G = /* @__PURE__ */ new Map();
      for (v = V; v <= A; v++) {
        const ye = f[v] = _ ? Ge(f[v]) : qe(f[v]);
        ye.key != null && G.set(ye.key, v);
      }
      let U, ne = 0;
      const le = A - V + 1;
      let Se = !1, Le = 0;
      const Be = new Array(le);
      for (v = 0; v < le; v++) Be[v] = 0;
      for (v = L; v <= F; v++) {
        const ye = c[v];
        if (ne >= le) {
          Fe(ye, g, y, !0);
          continue;
        }
        let Re;
        if (ye.key != null)
          Re = G.get(ye.key);
        else
          for (U = V; U <= A; U++)
            if (Be[U - V] === 0 && Tt(ye, f[U])) {
              Re = U;
              break;
            }
        Re === void 0 ? Fe(ye, g, y, !0) : (Be[Re - V] = v + 1, Re >= Le ? Le = Re : Se = !0, T(
          ye,
          f[Re],
          h,
          null,
          g,
          y,
          k,
          w,
          _
        ), ne++);
      }
      const Co = Se ? _r(Be) : dt;
      for (U = Co.length - 1, v = le - 1; v >= 0; v--) {
        const ye = V + v, Re = f[ye], Lo = f[ye + 1], Ro = ye + 1 < O ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Lo.el || Vt(Lo)
        ) : x;
        Be[v] === 0 ? T(
          null,
          Re,
          h,
          Ro,
          g,
          y,
          k,
          w,
          _
        ) : Se && (U < 0 || v !== Co[U] ? lt(Re, h, Ro, 2) : U--);
      }
    }
  }, lt = (c, f, h, x, g = null) => {
    const { el: y, type: k, transition: w, children: _, shapeFlag: v } = c;
    if (v & 6) {
      lt(c.component.subTree, f, h, x);
      return;
    }
    if (v & 128) {
      c.suspense.move(f, h, x);
      return;
    }
    if (v & 64) {
      k.move(c, f, h, At);
      return;
    }
    if (k === ie) {
      o(y, f, h);
      for (let F = 0; F < _.length; F++)
        lt(_[F], f, h, x);
      o(c.anchor, f, h);
      return;
    }
    if (k === Ki) {
      $(c, f, h);
      return;
    }
    if (x !== 2 && v & 1 && w)
      if (x === 0)
        w.persisted && !y[Ii] ? o(y, f, h) : (w.beforeEnter(y), o(y, f, h), he(() => w.enter(y), g));
      else {
        const { leave: F, delayLeave: A, afterLeave: L } = w, V = () => {
          c.ctx.isUnmounted ? n(y) : o(y, f, h);
        }, G = () => {
          const U = y._isLeaving || !!y[Ii];
          y._isLeaving && y[Ii](
            !0
            /* cancelled */
          ), w.persisted && !U ? V() : F(y, () => {
            V(), L && L();
          });
        };
        A ? A(y, V, G) : G();
      }
    else
      o(y, f, h);
  }, Fe = (c, f, h, x = !1, g = !1) => {
    const {
      type: y,
      props: k,
      ref: w,
      children: _,
      dynamicChildren: v,
      shapeFlag: O,
      patchFlag: F,
      dirs: A,
      cacheIndex: L,
      memo: V
    } = c;
    if ((F === -2 || v && v.hasOnce) && (g = !1), w != null && (Ie(), Ht(w, null, h, c, !0), $e()), L != null && (!c.ctx || c.ctx === f) && (f.renderCache[L] = void 0), O & 256 && f.ctx.deactivate(c))
      return;
    const G = O & 1 && A, U = !qt(c);
    let ne;
    if (U && (ne = k && k.onVnodeBeforeUnmount) && De(ne, f, c), O & 6)
      Hs(c.component, h, x);
    else {
      if (O & 128) {
        c.suspense.unmount(h, x);
        return;
      }
      G && ct(c, null, f, "beforeUnmount"), O & 64 ? c.type.remove(
        c,
        f,
        h,
        At,
        x
      ) : v && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !v.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (y !== ie || F > 0 && F & 64) ? Ot(
        v,
        f,
        h,
        !1,
        !0
      ) : (y === ie && F & 384 || !g && O & 16) && Ot(_, f, h), x && Mo(c);
    }
    const le = V != null && L == null;
    (U && (ne = k && k.onVnodeUnmounted) || G || le) && he(() => {
      ne && De(ne, f, c), G && ct(c, null, f, "unmounted"), le && (c.el = null);
    }, h);
  }, Mo = (c) => {
    const { type: f, el: h, anchor: x, transition: g } = c, y = f === ie;
    if (y && !g) {
      To(h, x);
      return;
    }
    if (f === Ki) {
      M(c), g && !g.persisted && g.afterLeave && g.afterLeave();
      return;
    }
    const k = y ? to(c) : c, w = () => {
      y ? m(h) && To(h, x) : n(h), g && !g.persisted && g.afterLeave && g.afterLeave();
    };
    if (k && k.shapeFlag & 1 && g && !g.persisted) {
      const { leave: _, delayLeave: v } = g, O = k.el, F = () => _(O, w);
      v ? v(O, w, F) : F();
    } else
      w();
  }, To = (c, f) => {
    let h;
    for (; c !== f; )
      h = p(c), n(c), c = h;
    n(f);
  }, Hs = (c, f, h) => {
    const { bum: x, scope: g, job: y, subTree: k, um: w, m: _, a: v } = c;
    Yo(_), Yo(v), x && li(x), g.stop(), y ? (y.flags |= 8, Fe(k, c, f, h)) : k && (k.transition = c.vnode.transition, Fe(k, c, f, h)), w && he(w, f);
    const O = () => {
      c.isUnmounted = !0;
    };
    O.flags = 16, he(O, f);
  }, Ot = (c, f, h, x = !1, g = !1, y = 0) => {
    for (let k = y; k < c.length; k++)
      Fe(c[k], f, h, x, g);
  }, ti = (c) => {
    if (c.shapeFlag & 6)
      return ti(c.component.subTree);
    if (c.shapeFlag & 128)
      return c.suspense.next();
    const f = p(c.anchor || c.el), h = f && f[Ea];
    return h ? p(h) : f;
  }, Po = (c, f, h) => {
    const x = c && f._vnode ? void 0 : c && c.component ? c.component.uid : Mr();
    Ma(() => {
      c == null ? f._vnode && Fe(f._vnode, null, null, !0) : T(
        f._vnode || null,
        c,
        f,
        null,
        null,
        null,
        h
      ), f._vnode = c;
    }, x);
  }, At = {
    p: T,
    um: Fe,
    m: lt,
    r: Mo,
    mt: St,
    mc: te,
    pc: J,
    pbc: Ke,
    n: ti,
    o: e
  };
  return {
    render: Po,
    hydrate: void 0,
    createApp: nr(Po)
  };
}
function zi({ type: e, props: t }, i) {
  return i === "svg" && e === "foreignObject" || i === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : i;
}
function ut({ effect: e, job: t }, i) {
  i ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function xr(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function _s(e, t, i = !1) {
  const o = e.children, n = t.children;
  if (C(o) && C(n))
    for (let s = 0; s < o.length; s++) {
      const a = o[s];
      let r = n[s];
      r.shapeFlag & 1 && !r.dynamicChildren && ((r.patchFlag <= 0 || r.patchFlag === 32) && (r = n[s] = Ge(n[s]), r.el = a.el), !i && r.patchFlag !== -2 && _s(a, r)), r.type === Ci && (r.patchFlag === -1 && (r = n[s] = Ge(r)), r.el = a.el), r.type === Pe && !r.el && (r.el = a.el);
    }
}
function _r(e) {
  const t = e.slice(), i = [0];
  let o, n, s, a, r;
  const l = e.length;
  for (o = 0; o < l; o++) {
    const d = e[o];
    if (d !== 0) {
      if (n = i[i.length - 1], e[n] < d) {
        t[o] = n, i.push(o);
        continue;
      }
      for (s = 0, a = i.length - 1; s < a; )
        r = s + a >> 1, e[i[r]] < d ? s = r + 1 : a = r;
      d < e[i[s]] && (s > 0 && (t[o] = i[s - 1]), i[s] = o);
    }
  }
  for (s = i.length, a = i[s - 1]; s-- > 0; )
    i[s] = a, a = t[a];
  return i;
}
function ws(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : ws(t);
}
function Yo(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Vt(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Vt(t.subTree);
  const i = e.suspense;
  return i && i.activeBranch ? Vt(i.activeBranch) : null;
}
const ks = (e) => e.__isSuspense, wr = /* @__PURE__ */ Symbol("_deferredEnter");
function kr(e, t) {
  t && t.pendingBranch ? C(e) ? t.effects.push(...e) : t.effects.push(e) : Aa(e);
}
const ie = /* @__PURE__ */ Symbol.for("v-fgt"), Ci = /* @__PURE__ */ Symbol.for("v-txt"), Pe = /* @__PURE__ */ Symbol.for("v-cmt"), Ki = /* @__PURE__ */ Symbol.for("v-stc"), pt = [];
let xe = null;
function N(e = !1) {
  pt.push(xe = e ? null : []);
}
function Fs() {
  pt.pop(), xe = pt[pt.length - 1] || null;
}
let Kt = 1;
function gi(e, t = !1) {
  Kt += e, e < 0 && xe && t && (xe.hasOnce = !0);
}
function Ss(e) {
  return e.dynamicChildren = Kt > 0 ? xe || dt : null, Fs(), Kt > 0 && xe && xe.push(e), e;
}
function K(e, t, i, o, n, s) {
  return Ss(
    H(
      e,
      t,
      i,
      o,
      n,
      s,
      !0
    )
  );
}
function ao(e, t, i, o, n) {
  return Ss(
    fe(
      e,
      t,
      i,
      o,
      n,
      !0
    )
  );
}
function Bt(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Tt(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Os = ({ key: e }) => e ?? null, ci = ({
  ref: e,
  ref_key: t,
  ref_for: i
}) => (typeof e == "number" && (e = "" + e), e != null ? oe(e) || /* @__PURE__ */ de(e) || E(e) ? { i: _e, r: e, k: t, f: !!i } : e : null);
function H(e, t = null, i = null, o = 0, n = null, s = e === ie ? 0 : 1, a = !1, r = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Os(t),
    ref: t && ci(t),
    scopeId: ts,
    slotScopeIds: null,
    children: i,
    component: null,
    suspense: null,
    ssContent: null,
    ssFallback: null,
    dirs: null,
    transition: null,
    el: null,
    anchor: null,
    target: null,
    targetStart: null,
    targetAnchor: null,
    staticCount: 0,
    shapeFlag: s,
    patchFlag: o,
    dynamicProps: n,
    dynamicChildren: null,
    appContext: null,
    ctx: _e
  };
  return r ? (vi(l, i), s & 128 && e.normalize(l)) : i && (l.shapeFlag |= oe(i) ? 8 : 16), Kt > 0 && // avoid a block node from tracking itself
  !a && // has current parent block
  xe && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || s & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && xe.push(l), l;
}
const fe = Fr;
function Fr(e, t = null, i = null, o = 0, n = null, s = !1) {
  if ((!e || e === Ja) && (e = Pe), Bt(e)) {
    const r = kt(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return i && vi(r, i), Kt > 0 && !s && xe && (r.shapeFlag & 6 ? xe[xe.indexOf(e)] = r : xe.push(r)), r.patchFlag = -2, r;
  }
  if (Er(e) && (e = e.__vccOpts), t) {
    t = Sr(t);
    let { class: r, style: l } = t;
    r && !oe(r) && (t.class = Xt(r)), j(l) && (/* @__PURE__ */ xo(l) && !C(l) && (l = ae({}, l)), t.style = Gt(l));
  }
  const a = oe(e) ? 1 : ks(e) ? 128 : Mi(e) ? 64 : j(e) ? 4 : E(e) ? 2 : 0;
  return H(
    e,
    t,
    i,
    o,
    n,
    a,
    s,
    !0
  );
}
function Sr(e) {
  return e ? /* @__PURE__ */ xo(e) ? ae({}, e) : hs(e) ? ae({}, e[Cs] || e) : e : null;
}
function kt(e, t, i = !1, o = !1) {
  const { props: n, ref: s, patchFlag: a, children: r, transition: l } = e, d = t ? Or(n || {}, t) : n, u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: d,
    key: d && Os(d),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      i && s ? C(s) ? s.concat(ci(t)) : [s, ci(t)] : ci(t)
    ) : s,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: r,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: t && e.type !== ie ? a === -1 ? 16 : a | 16 : a,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: l,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && kt(e.ssContent),
    ssFallback: e.ssFallback && kt(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return l && o && Et(
    u,
    l.clone(u)
  ), u;
}
function As(e = " ", t = 0) {
  return fe(Ci, null, e, t);
}
function Bi(e = "", t = !1) {
  return t ? (N(), ao(Pe, null, e)) : fe(Pe, null, e);
}
function qe(e) {
  return e == null || typeof e == "boolean" ? fe(Pe) : C(e) ? fe(
    ie,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Bt(e) ? Ge(e) : fe(Ci, null, String(e));
}
function Ge(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : kt(e);
}
function vi(e, t) {
  let i = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if (C(t))
    i = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const n = t.default;
      n && (n._c && (n._d = !1), vi(e, n()), n._c && (n._d = !0));
      return;
    } else {
      i = 32;
      const n = t._;
      !n && !hs(t) ? t._ctx = _e : n === 3 && _e && (_e.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (E(t)) {
    if (o & 65) {
      vi(e, { default: t });
      return;
    }
    t = { default: t, _ctx: _e }, i = 32;
  } else
    t = String(t), o & 64 ? (i = 16, t = [As(t)]) : i = 8;
  e.children = t, e.shapeFlag |= i;
}
function Or(...e) {
  const t = {};
  for (let i = 0; i < e.length; i++) {
    const o = e[i];
    for (const n in o)
      if (n === "class")
        t.class !== o.class && (t.class = Xt([t.class, o.class]));
      else if (n === "style")
        t.style = Gt([t.style, o.style]);
      else if (xi(n)) {
        const s = t[n], a = o[n];
        a && s !== a && !(C(s) && s.includes(a)) ? t[n] = s ? [].concat(s, a) : a : a == null && s == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !_i(n) && (t[n] = a);
      } else n !== "" && (t[n] = o[n]);
  }
  return t;
}
function De(e, t, i, o = null) {
  Te(e, t, 7, [
    i,
    o
  ]);
}
const Ar = /* @__PURE__ */ cs();
let Ms = 0;
function Mr() {
  return Ms;
}
function Tr(e, t, i) {
  const o = e.type, n = (t ? t.appContext : e.appContext) || Ar, s = {
    uid: Ms++,
    vnode: e,
    type: o,
    parent: t,
    appContext: n,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Zs(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(n.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: vs(o, n),
    emitsOptions: us(o, n),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: X,
    // inheritAttrs
    inheritAttrs: o.inheritAttrs,
    // state
    ctx: X,
    data: X,
    props: X,
    attrs: X,
    slots: X,
    refs: X,
    setupState: X,
    setupContext: null,
    // suspense related
    suspense: i,
    suspenseId: i ? i.pendingId : 0,
    asyncDep: null,
    asyncResolved: !1,
    // lifecycle hooks
    // not using enums here because it results in computed properties
    isMounted: !1,
    isUnmounted: !1,
    isDeactivated: !1,
    bc: null,
    c: null,
    bm: null,
    m: null,
    bu: null,
    u: null,
    um: null,
    bum: null,
    da: null,
    a: null,
    rtg: null,
    rtc: null,
    ec: null,
    sp: null
  };
  return s.ctx = { _: s }, s.root = t ? t.root : s, s.emit = ar.bind(null, s), e.ce && e.ce(s), s;
}
let ve = null;
const Pr = () => ve || _e;
let yi, jt;
{
  const e = ki(), t = (i, o) => {
    let n;
    return (n = e[i]) || (n = e[i] = []), n.push(o), (s) => {
      n.length > 1 ? n.forEach((a) => a(s)) : n[0](s);
    };
  };
  yi = t(
    "__VUE_INSTANCE_SETTERS__",
    (i) => ve = i
  ), jt = t(
    "__VUE_SSR_SETTERS__",
    (i) => Ut = i
  );
}
const Yt = (e) => {
  const t = ve;
  return yi(e), e.scope.on(), () => {
    e.scope.off(), yi(t);
  };
}, Zo = () => {
  ve && ve.scope.off(), yi(null);
};
function Ts(e) {
  return e.vnode.shapeFlag & 4;
}
let Ut = !1;
function Cr(e, t = !1, i = !1) {
  t && jt(t);
  const { props: o, children: n } = e.vnode, s = Ts(e);
  dr(e, o, s, t), gr(e, n, i || t);
  const a = s ? Lr(e, t) : void 0;
  return t && jt(!1), a;
}
function Lr(e, t) {
  const i = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Ya);
  const { setup: o } = i;
  if (o) {
    Ie();
    const n = e.setupContext = o.length > 1 ? Dr(e) : null, s = Yt(e), a = Jt(
      o,
      e,
      0,
      [
        e.props,
        n
      ]
    ), r = Sn(a);
    if ($e(), s(), (r || e.sp) && !qt(e) && ss(e), r) {
      if (a.then(Zo, Zo), t)
        return a.then((l) => {
          jt(!0);
          try {
            Qo(e, l, t);
          } finally {
            jt(!1);
          }
        }).catch((l) => {
          Ai(l, e, 0, void 0, !0), e.ssrRender = (d, u) => u("<!---->");
        });
      e.asyncDep = a;
    } else
      Qo(e, a);
  } else
    Ps(e);
}
function Qo(e, t, i) {
  E(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : j(t) && (e.setupState = Gn(t)), Ps(e);
}
function Ps(e, t, i) {
  const o = e.type;
  e.render || (e.render = o.render || Ve);
  {
    const n = Yt(e);
    Ie();
    try {
      Za(e);
    } finally {
      $e(), n();
    }
  }
}
const Cs = /* @__PURE__ */ Symbol(), Rr = {
  get(e, t) {
    return ue(e, "get", ""), t === Cs ? e : e[t];
  }
};
function Dr(e) {
  const t = (i) => {
    e.exposed = i || {};
  };
  return {
    attrs: new Proxy(e.attrs, Rr),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Li(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Gn(va(e.exposed)), {
    get(t, i) {
      if (i in t)
        return t[i];
      if (i in Wt)
        return Wt[i](e);
    },
    has(t, i) {
      return i in t || i in Wt;
    }
  })) : e.proxy;
}
function Er(e) {
  return E(e) && "__vccOpts" in e;
}
const se = (e, t) => /* @__PURE__ */ wa(e, t, Ut);
function Hr(e, t, i) {
  try {
    gi(-1);
    const o = arguments.length;
    return o === 2 ? j(t) && !C(t) ? Bt(t) ? fe(e, null, [t]) : fe(e, t) : fe(e, null, t) : (o > 3 ? i = Array.prototype.slice.call(arguments, 2) : o === 3 && Bt(i) && (i = [i]), fe(e, t, i));
  } finally {
    gi(1);
  }
}
const qr = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ro;
const en = typeof window < "u" && window.trustedTypes;
if (en)
  try {
    ro = /* @__PURE__ */ en.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Ls = ro ? (e) => ro.createHTML(e) : (e) => e, Wr = "http://www.w3.org/2000/svg", Vr = "http://www.w3.org/1998/Math/MathML", Ue = typeof document < "u" ? document : null, tn = Ue && /* @__PURE__ */ Ue.createElement("template"), Nr = {
  insert: (e, t, i) => {
    t.insertBefore(e, i || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, i, o) => {
    const n = t === "svg" ? Ue.createElementNS(Wr, e) : t === "mathml" ? Ue.createElementNS(Vr, e) : i ? Ue.createElement(e, { is: i }) : Ue.createElement(e);
    return e === "select" && o && o.multiple != null && n.setAttribute("multiple", o.multiple), n;
  },
  createText: (e) => Ue.createTextNode(e),
  createComment: (e) => Ue.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => Ue.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, i, o, n, s) {
    const a = i ? i.previousSibling : t.lastChild;
    if (n && (n === s || n.nextSibling))
      for (; t.insertBefore(n.cloneNode(!0), i), !(n === s || !(n = n.nextSibling)); )
        ;
    else {
      tn.innerHTML = Ls(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const r = tn.content;
      if (o === "svg" || o === "mathml") {
        const l = r.firstChild;
        for (; l.firstChild; )
          r.appendChild(l.firstChild);
        r.removeChild(l);
      }
      t.insertBefore(r, i);
    }
    return [
      // first
      a ? a.nextSibling : t.firstChild,
      // last
      i ? i.previousSibling : t.lastChild
    ];
  }
}, Ir = /* @__PURE__ */ Symbol("_vtc");
function $r(e, t, i) {
  const o = e[Ir];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : i ? e.setAttribute("class", t) : e.className = t;
}
const on = /* @__PURE__ */ Symbol("_vod"), zr = /* @__PURE__ */ Symbol("_vsh"), Kr = /* @__PURE__ */ Symbol(""), Br = /(?:^|;)\s*display\s*:/;
function jr(e, t, i) {
  const o = e.style, n = oe(i);
  let s = !1;
  if (i && !n) {
    if (t)
      if (oe(t))
        for (const a of t.split(";")) {
          const r = a.slice(0, a.indexOf(":")).trim();
          i[r] == null && Ct(o, r, "");
        }
      else
        for (const a in t)
          i[a] == null && Ct(o, a, "");
    for (const a in i) {
      a === "display" && (s = !0);
      const r = i[a];
      r != null ? Gr(
        e,
        a,
        !oe(t) && t ? t[a] : void 0,
        r
      ) || Ct(o, a, r) : Ct(o, a, "");
    }
  } else if (n) {
    if (t !== i) {
      const a = o[Kr];
      a && (i += ";" + a), o.cssText = i, s = Br.test(i);
    }
  } else t && e.removeAttribute("style");
  on in e && ((!n || t !== i) && (e[on] = s ? o.display : ""), e[zr] && (o.display = "none"));
}
const si = /\s*!important$/;
function Ct(e, t, i) {
  if (C(i))
    i.forEach((o) => Ct(e, t, o));
  else if (i == null && (i = ""), t.startsWith("--"))
    si.test(i) ? e.setProperty(t, i.replace(si, ""), "important") : e.setProperty(t, i);
  else {
    const o = Ur(e, t);
    si.test(i) ? e.setProperty(
      st(o),
      i.replace(si, ""),
      "important"
    ) : e[o] = i;
  }
}
const nn = ["Webkit", "Moz", "ms"], ji = {};
function Ur(e, t) {
  const i = ji[t];
  if (i)
    return i;
  let o = Ae(t);
  if (o !== "filter" && o in e)
    return ji[t] = o;
  o = Mn(o);
  for (let n = 0; n < nn.length; n++) {
    const s = nn[n] + o;
    if (s in e)
      return ji[t] = s;
  }
  return t;
}
function Gr(e, t, i, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && oe(o) && i === o;
}
const sn = "http://www.w3.org/1999/xlink";
function an(e, t, i, o, n, s = Xs(t)) {
  o && t.startsWith("xlink:") ? i == null ? e.removeAttributeNS(sn, t.slice(6, t.length)) : e.setAttributeNS(sn, t, i) : i == null || s && !Pn(i) ? e.removeAttribute(t) : e.setAttribute(
    t,
    s ? "" : Ne(i) ? String(i) : i
  );
}
function rn(e, t, i, o, n) {
  if (t === "innerHTML" || t === "textContent") {
    i != null && (e[t] = t === "innerHTML" ? Ls(i) : i);
    return;
  }
  const s = e.tagName;
  if (t === "value" && s !== "PROGRESS" && // custom elements may use _value internally
  !s.includes("-")) {
    const r = s === "OPTION" ? e.getAttribute("value") || "" : e.value, l = i == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(i);
    (r !== l || !("_value" in e)) && (e.value = l), i == null && e.removeAttribute(t), e._value = i;
    return;
  }
  let a = !1;
  if (i === "" || i == null) {
    const r = typeof e[t];
    r === "boolean" ? i = Pn(i) : i == null && r === "string" ? (i = "", a = !0) : r === "number" && (i = 0, a = !0);
  }
  try {
    e[t] = i;
  } catch {
  }
  a && e.removeAttribute(n || t);
}
function _t(e, t, i, o) {
  e.addEventListener(t, i, o);
}
function Xr(e, t, i, o) {
  e.removeEventListener(t, i, o);
}
const ln = /* @__PURE__ */ Symbol("_vei");
function Jr(e, t, i, o, n = null) {
  const s = e[ln] || (e[ln] = {}), a = s[t];
  if (o && a)
    a.value = o;
  else {
    const [r, l] = Qr(t);
    if (o) {
      const d = s[t] = il(
        o,
        n
      );
      _t(e, r, d, l);
    } else a && (Xr(e, r, a, l), s[t] = void 0);
  }
}
const Yr = /(Once|Passive|Capture)$/, Zr = /^on:?(?:Once|Passive|Capture)$/;
function Qr(e) {
  let t, i;
  for (; (i = e.match(Yr)) && !Zr.test(e); )
    t || (t = {}), e = e.slice(0, e.length - i[1].length), t[i[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : st(e.slice(2)), t];
}
let Ui = 0;
const el = /* @__PURE__ */ Promise.resolve(), tl = () => Ui || (el.then(() => Ui = 0), Ui = Date.now());
function il(e, t) {
  const i = (o) => {
    if (!o._vts)
      o._vts = Date.now();
    else if (o._vts <= i.attached)
      return;
    const n = i.value;
    if (C(n)) {
      const s = o.stopImmediatePropagation;
      o.stopImmediatePropagation = () => {
        s.call(o), o._stopped = !0;
      };
      const a = n.slice(), r = [o];
      for (let l = 0; l < a.length && !o._stopped; l++) {
        const d = a[l];
        d && Te(
          d,
          t,
          5,
          r
        );
      }
    } else
      Te(
        n,
        t,
        5,
        [o]
      );
  };
  return i.value = e, i.attached = tl(), i;
}
const cn = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, ol = (e, t, i, o, n, s) => {
  const a = n === "svg";
  t === "class" ? $r(e, o, a) : t === "style" ? jr(e, i, o) : xi(t) ? _i(t) || Jr(e, t, i, o, s) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : nl(e, t, o, a)) ? (rn(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && an(e, t, o, a, s, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (sl(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !oe(o))) ? rn(e, Ae(t), o, s, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), an(e, t, o, a));
};
function nl(e, t, i, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && cn(t) && E(i));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const n = e.tagName;
    if (n === "IMG" || n === "VIDEO" || n === "CANVAS" || n === "SOURCE")
      return !1;
  }
  return cn(t) && oe(i) ? !1 : t in e;
}
function sl(e, t) {
  const i = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!i)
    return !1;
  const o = Ae(t);
  return Array.isArray(i) ? i.some((n) => Ae(n) === o) : Object.keys(i).some((n) => Ae(n) === o);
}
const un = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return C(t) ? (i) => li(t, i) : t;
};
function al(e) {
  e.target.composing = !0;
}
function fn(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const ai = /* @__PURE__ */ Symbol("_assign"), ri = /* @__PURE__ */ Symbol("_initialValue");
function Gi(e, t, i) {
  return t && (e = e.trim()), i && (e = mo(e)), e;
}
const rl = {
  created(e, { modifiers: { lazy: t, trim: i, number: o } }, n) {
    e.parentNode && (e.type === "text" ? e[ri] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[ri] = e.defaultValue.replace(/\r\n?/g, `
`))), e[ai] = un(n);
    const s = o || n.props && n.props.type === "number";
    _t(e, t ? "change" : "input", (a) => {
      a.target.composing || e[ai](Gi(e.value, i, s));
    }), (i || s) && _t(e, "change", () => {
      e.value = Gi(e.value, i, s);
    }), t || (_t(e, "compositionstart", al), _t(e, "compositionend", fn), _t(e, "change", fn));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: i, number: o } }) {
    const n = t ?? "", s = e[ri];
    delete e[ri], s !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== s ? e[ai](Gi(e.value, i, o)) : e.value = n;
  },
  beforeUpdate(e, { value: t, oldValue: i, modifiers: { lazy: o, trim: n, number: s } }, a) {
    if (e[ai] = un(a), e.composing) return;
    const r = (s || e.type === "number") && !/^0\d/.test(e.value) ? mo(e.value) : e.value, l = t ?? "";
    if (r === l)
      return;
    const d = e.getRootNode();
    (d instanceof Document || d instanceof ShadowRoot) && d.activeElement === e && e.type !== "range" && (o && t === i || n && e.value.trim() === l) || (e.value = l);
  }
}, ll = ["ctrl", "shift", "alt", "meta"], cl = {
  stop: (e) => e.stopPropagation(),
  prevent: (e) => e.preventDefault(),
  self: (e) => e.target !== e.currentTarget,
  ctrl: (e) => !e.ctrlKey,
  shift: (e) => !e.shiftKey,
  alt: (e) => !e.altKey,
  meta: (e) => !e.metaKey,
  left: (e) => "button" in e && e.button !== 0,
  middle: (e) => "button" in e && e.button !== 1,
  right: (e) => "button" in e && e.button !== 2,
  exact: (e, t) => ll.some((i) => e[`${i}Key`] && !t.includes(i))
}, dn = (e, t) => {
  if (!e) return e;
  const i = e._withMods || (e._withMods = {}), o = t.join(".");
  return i[o] || (i[o] = ((n, ...s) => {
    for (let a = 0; a < t.length; a++) {
      const r = cl[t[a]];
      if (r && r(n, t)) return;
    }
    return e(n, ...s);
  }));
}, ul = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, mn = (e, t) => {
  const i = e._withKeys || (e._withKeys = {}), o = t.join(".");
  return i[o] || (i[o] = ((n) => {
    if (!("key" in n))
      return;
    const s = st(n.key);
    if (t.some(
      (a) => a === s || ul[a] === s
    ))
      return e(n);
  }));
}, fl = /* @__PURE__ */ ae({ patchProp: ol }, Nr);
let pn;
function dl() {
  return pn || (pn = yr(fl));
}
const ml = ((...e) => {
  const t = dl().createApp(...e), { mount: i } = t;
  return t.mount = (o) => {
    const n = hl(o);
    if (!n) return;
    const s = t._component;
    !E(s) && !s.render && !s.template && (s.template = n.innerHTML), n.nodeType === 1 && (n.textContent = "");
    const a = i(n, !1, pl(n));
    return n instanceof Element && (n.removeAttribute("v-cloak"), n.setAttribute("data-v-app", "")), a;
  }, t;
});
function pl(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function hl(e) {
  return oe(e) ? document.querySelector(e) : e;
}
const gl = ':host{--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--accent-ink: #1a1203;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;--sans: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;--mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;display:block;color:var(--fg);font:11px/1.35 var(--sans)}@media(prefers-color-scheme:dark){:host{--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--accent-ink: #1a1203;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}}:host([theme="light"]){--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;color-scheme:light}:host([theme="dark"]){--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}*{box-sizing:border-box}button,select,input{font:inherit;color:inherit}.lbl{font-size:10px;color:var(--muted);letter-spacing:.02em}:focus-visible{outline:2px solid var(--mod);outline-offset:1px}.scroller{overflow-x:auto}.device{background:var(--device);border:1px solid var(--line);border-radius:4px;overflow:hidden;min-width:1160px}.titlebar{display:flex;align-items:center;gap:10px;padding:5px 10px;background:var(--panel);border-bottom:1px solid var(--line)}.titlebar h1{font-size:12px;font-weight:700;margin:0;letter-spacing:.02em}.titlebar .sp{flex:1}.pill{border:1px solid var(--line);background:var(--inset);border-radius:3px;padding:2px 7px;cursor:pointer}.pill:disabled{opacity:.4;cursor:default}.pill[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}.onoff{width:10px;height:10px;border-radius:50%;background:var(--accent);display:inline-block}.voicedots{display:inline-flex;gap:3px}.voicedots i{width:6px;height:6px;border-radius:1px;background:var(--inset);border:1px solid var(--line)}.voicedots i.on{background:var(--accent);border-color:var(--accent)}.editor{display:grid;grid-template-columns:310px 210px minmax(0,1fr);gap:1px;background:var(--line)}.sec{background:var(--device);padding:10px 12px;display:flex;flex-direction:column;gap:10px;min-width:0}.sec h2{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin:0;font-weight:600;display:flex;justify-content:space-between;gap:8px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}.row.spread{justify-content:space-between}.banks{display:flex;flex-direction:column;gap:4px}.bank{display:grid;grid-template-columns:62px repeat(8,minmax(0,1fr));gap:2px;align-items:center}.bank .bl{font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}.eb{height:22px;border:1px solid var(--line);background:var(--inset);border-radius:2px;cursor:pointer;font-family:var(--mono);font-size:10px;padding:0}.eb:hover{border-color:var(--muted)}.eb[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:600}.engname{background:var(--inset);border-radius:3px;padding:6px 8px}.engname b{font-size:13px}.knob{display:flex;flex-direction:column;align-items:center;gap:2px;width:62px;-webkit-user-select:none;user-select:none}.knob .dial{cursor:ns-resize;touch-action:none;border-radius:50%}.knob .dial:focus-visible{outline-offset:-2px}.knob .kval{cursor:text}.knob .kedit{width:64px;border:1px solid var(--mod);color:var(--fg);outline:none;-webkit-user-select:text;user-select:text}.knob.big{width:86px}.knob.off{opacity:.35}.knob.off .dial,.knob.off .kval{cursor:default}.knob svg{display:block;overflow:visible}.knob .kname{font-size:10px;font-weight:600;text-align:center}.knob .ksub{font-size:9px;color:var(--muted);text-align:center;min-height:2.4em;line-height:1.2}.knob .kval{font-family:var(--mono);font-size:10px;background:var(--inset);border-radius:2px;padding:0 4px;min-width:40px;text-align:center;white-space:nowrap}.trk{fill:none;stroke:var(--knob-track);stroke-linecap:round}.val{fill:none;stroke:var(--accent);stroke-linecap:round}.modarc{fill:none;stroke:var(--mod);stroke-linecap:round;opacity:.85}.cap{fill:var(--panel);stroke:var(--line)}.ptr{stroke:var(--fg);stroke-width:2;stroke-linecap:round}.seg{display:inline-flex;border:1px solid var(--line);border-radius:3px;overflow:hidden}.seg button{border:0;background:var(--inset);padding:3px 7px;cursor:pointer;border-right:1px solid var(--line)}.seg button:last-child{border-right:0}.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);font-weight:600}.field{display:flex;flex-direction:column;gap:3px;align-items:flex-start}.stepper{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:3px;background:var(--inset)}.stepper button{border:0;background:transparent;width:20px;cursor:pointer}.stepper button:disabled{opacity:.35;cursor:default}.stepper span{min-width:34px;text-align:center;font-family:var(--mono)}.tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:-2px 0 0}.tabs button{border:1px solid var(--line);border-bottom:0;background:var(--inset);padding:4px 10px;border-radius:3px 3px 0 0;cursor:pointer;font-weight:600}.tabs button[aria-selected=true]{background:var(--panel);color:var(--fg);box-shadow:inset 0 2px 0 var(--accent)}.tabbody{background:var(--panel);border:1px solid var(--line);border-top:0;padding:10px;border-radius:0 0 3px 3px;min-width:0}.mxwrap{overflow-x:auto}table.mx{border-collapse:separate;border-spacing:2px}.mx th{font-weight:600;font-size:10px;padding:2px 4px;white-space:nowrap}.mx thead th{color:var(--muted);text-align:center}.mx thead th.grp{font-size:9px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid var(--line)}.mx tbody th{text-align:left;min-width:96px}.mx tbody th .sub{display:block;font-weight:400;font-size:9px;color:var(--muted)}.cell{width:44px;height:22px;background:var(--inset);border-radius:2px;position:relative;cursor:ns-resize;touch-action:none;-webkit-user-select:none;user-select:none;font-family:var(--mono);font-size:9.5px;text-align:center;line-height:22px;overflow:hidden}.cell .f{position:absolute;top:3px;bottom:3px;border-radius:1px}.cell .f.p{left:50%;background:var(--mod)}.cell .f.n{right:50%;background:var(--neg)}.cell .t{position:relative;color:var(--fg)}.cell.zero .t{color:transparent}.cell:hover,.cell.dragging{outline:1px solid var(--muted)}.cell .cedit{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;border:1px solid var(--mod);background:var(--panel);color:var(--fg);font:inherit;text-align:center;padding:0;outline:none}.cell.on .t{font-weight:600}.mxfoot{display:flex;gap:14px;align-items:flex-start;margin-top:10px}.modgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:8px}.mcard{background:var(--device);border:1px solid var(--line);border-radius:3px;padding:8px;display:flex;flex-direction:column;gap:6px}.mcard header{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:700;font-size:11px}.mcard header .row{gap:4px;align-items:center}.mcard svg.plot{width:100%;height:64px;background:var(--inset);border-radius:2px;display:block}.plot .curve{fill:none;stroke:var(--mod);stroke-width:1.6}.plot .area{fill:var(--mod);opacity:.15}.plot .mid{stroke:var(--line);stroke-dasharray:2 3}.mcard .row{gap:2px;justify-content:space-between;flex-wrap:nowrap}.mcard .knob{width:48px}select{background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:2px 4px}.num{width:52px;background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:1px 4px;font-family:var(--mono)}.internals{display:flex;flex-direction:column;gap:12px}.slots{display:flex;gap:10px;flex-wrap:wrap}.slot{display:inline-flex;align-items:center;gap:4px}.slotname,.badge{font-family:var(--mono);font-size:10px;font-weight:700;color:var(--accent-ink);background:var(--mod);border-radius:2px;padding:0 4px}.igrid{display:grid;grid-template-columns:repeat(6,74px);gap:12px 8px}.icell{position:relative;display:flex;justify-content:center}.icell .badge{position:absolute;top:0;right:2px}.icell .knob .kname{min-height:2.6em;line-height:1.25}tr.off th,tr.off .cell{opacity:.35}.info{font-size:11px;line-height:1.4;color:var(--fg);background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:6px 8px;height:7.6em;overflow-y:auto}.info b{font-weight:600;margin-right:2px}.info .hint{color:var(--muted)}.sec>.info{flex:1 1 auto;height:auto;min-height:7.6em}.info .inactive{display:block;margin-top:3px;color:var(--muted);font-style:italic}.engname{display:flex;align-items:center;gap:6px}.infoicon{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:50%;border:1px solid var(--muted);color:var(--muted);font:italic 600 10px/1 Georgia,serif;cursor:help;flex:none}.infoicon:hover,.infoicon:focus-visible{color:var(--accent);border-color:var(--accent);outline:none}.device{min-width:0}.editor.lxr{grid-template-columns:250px minmax(0,1fr)}.voices{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px}.voices .eb{font-family:var(--sans);font-size:10px;height:26px}.sec.panel{gap:10px}.panelrow{display:grid;grid-template-columns:18px minmax(0,1fr);gap:6px}.rowtitle{writing-mode:vertical-rl;transform:rotate(180deg);text-align:center;font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);border-left:1px solid var(--line);padding:0 2px}.cards{display:flex;gap:6px;align-items:stretch}.card{flex:1 1 0;background:var(--panel);border:1px solid var(--line);border-radius:3px;padding:6px 10px 8px;display:flex;flex-direction:column;gap:6px}.card h3{margin:0;font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);font-weight:600;padding-bottom:4px;border-bottom:1px solid var(--line)}.controls{display:flex;gap:6px;align-items:flex-start;justify-content:space-between}.controls .divider{align-self:stretch;width:1px;background:var(--line);margin:0 2px}.ctl{display:flex;flex-direction:column;align-items:center;gap:3px;width:58px;flex:none}.ctl .visual{height:40px;width:100%;display:flex;align-items:center;justify-content:center}.ctl .kname{font-size:10px;font-weight:600;text-align:center;white-space:nowrap}.knob.ctl{width:58px}.choice select{width:100%;height:22px;font-size:10px}.choice .seg button{padding:3px 5px;font-size:10px}.globals{justify-content:space-around}', vl = [{ id: 0, symbol: "voice", name: "Voice", kind: "enum", min: 0, max: 4, default: 0, labels: ["Kick", "Tom", "Snare", "Cymbal", "HiHat"] }, { id: 1, symbol: "key_track", name: "Key Track", kind: "toggle", min: 0, max: 1, default: 1, labels: ["Off", "On"] }, { id: 2, symbol: "gain", name: "Gain", kind: "int", min: -24, max: 12, default: 0, unit: "dB" }, { id: 3, symbol: "tempo", name: "Tempo", kind: "int", min: 20, max: 300, default: 120, unit: "BPM" }], yl = /* @__PURE__ */ JSON.parse('[{"index":0,"id":"kick","name":"Kick","params":[{"id":1000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-29},{"id":1001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":1002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":1003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":1004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":1005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":21},{"id":1006,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":46},{"id":1007,"symbol":"pitch_decay","name":"Pitch Dec","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":26},{"id":1008,"symbol":"pitch_slope","name":"Pitch Slp","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":22},{"id":1009,"symbol":"pitch_amount","name":"Pitch Amt","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":44},{"id":1010,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":1011,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":1012,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":1013,"symbol":"fm_amount","name":"FM Amt","section":"fm","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":1014,"symbol":"fm_freq","name":"FM Freq","section":"fm","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":1015,"symbol":"fm_wave","name":"FM Wave","section":"fm","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":1016,"symbol":"fm_mode","name":"FM Mode","section":"fm","page":3,"kind":"enum","min":0,"max":1,"default":0,"labels":["FM","Mix"]},{"id":1017,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":1018,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":1019,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":1020,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":127},{"id":1021,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":1022,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":0,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":1023,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":1024,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":1025,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":1026,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":1027,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":1028,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":1029,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":1030,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":1031,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":1032,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":1033,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":1034,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":1,"id":"tom","name":"Tom","params":[{"id":2000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-19},{"id":2001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":2002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":2003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":2004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":2005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":13},{"id":2006,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":11},{"id":2007,"symbol":"pitch_decay","name":"Pitch Dec","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":93},{"id":2008,"symbol":"pitch_slope","name":"Pitch Slp","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":10},{"id":2009,"symbol":"pitch_amount","name":"Pitch Amt","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":14},{"id":2010,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":2011,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":2012,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":2013,"symbol":"fm_amount","name":"FM Amt","section":"fm","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":2014,"symbol":"fm_freq","name":"FM Freq","section":"fm","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":2015,"symbol":"fm_wave","name":"FM Wave","section":"fm","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":2016,"symbol":"fm_mode","name":"FM Mode","section":"fm","page":3,"kind":"enum","min":0,"max":1,"default":0,"labels":["FM","Mix"]},{"id":2017,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":2018,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":2019,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":2020,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":127},{"id":2021,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":2022,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":0,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":2023,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":2024,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":2025,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":2026,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":2027,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":2028,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":2029,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":2030,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":2031,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":2032,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":2033,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":2034,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":2,"id":"snare","name":"Snare","params":[{"id":3000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-15},{"id":3001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":1},{"id":3002,"symbol":"noise_freq","name":"Noise Frq","section":"noise","page":0,"kind":"int","min":0,"max":127,"default":127},{"id":3003,"symbol":"noise_mix","name":"Noise Mix","section":"noise","page":0,"kind":"int","min":0,"max":127,"default":61},{"id":3004,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":1,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":3005,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":3006,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":3007,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":10},{"id":3008,"symbol":"amp_repeat","name":"Repeat","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":3009,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":10},{"id":3010,"symbol":"pitch_decay","name":"Pitch Dec","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":14},{"id":3011,"symbol":"pitch_slope","name":"Pitch Slp","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":15},{"id":3012,"symbol":"pitch_amount","name":"Pitch Amt","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":81},{"id":3013,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Noise Freq","Noise Mix","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":3014,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":3015,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":3016,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":3017,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":3018,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":3019,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":127},{"id":3020,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":3021,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":0,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":3022,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":3023,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":3024,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":3025,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":3026,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":3027,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":3028,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":3029,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Noise Freq","Noise Mix","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":3030,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":3031,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":3032,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":3033,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":3,"id":"cymbal","name":"Cymbal","params":[{"id":4000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":67},{"id":4001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":4002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":4,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":4003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":4004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":4005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":107},{"id":4006,"symbol":"amp_repeat","name":"Repeat","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":4007,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":4008,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":4009,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":4010,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":4011,"symbol":"mod1_freq","name":"1 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":4012,"symbol":"mod2_freq","name":"2 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":4013,"symbol":"mod1_gain","name":"1 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":4014,"symbol":"mod2_gain","name":"2 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":4015,"symbol":"mod1_wave","name":"1 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":4016,"symbol":"mod2_wave","name":"2 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":4017,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":4018,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":4019,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":4020,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":68},{"id":4021,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":4022,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":1,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":4023,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":4024,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":4025,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":4026,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":4027,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":4028,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":4029,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":4030,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":4031,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":4032,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":4033,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":4034,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":4,"id":"hihat","name":"HiHat","params":[{"id":5000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-10},{"id":5001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":5002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":5003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":5004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":5005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":5},{"id":5006,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":6},{"id":5007,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":5008,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":5009,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":5010,"symbol":"mod1_freq","name":"1 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":-4},{"id":5011,"symbol":"mod2_freq","name":"2 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":67},{"id":5012,"symbol":"mod1_gain","name":"1 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":127},{"id":5013,"symbol":"mod2_gain","name":"2 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":127},{"id":5014,"symbol":"mod1_wave","name":"1 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":5015,"symbol":"mod2_wave","name":"2 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":5016,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":5017,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":5018,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":5019,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":104},{"id":5020,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":5021,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":1,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":5022,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":5023,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":5024,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":5025,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":5026,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":5027,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":5028,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":5029,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":5030,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":5031,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":5032,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":5033,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]}]'), Rs = {
  global: vl,
  voices: yl
}, be = { voice: 0, keyTrack: 1, gain: 2, tempo: 3 }, bl = Rs.global, ht = Rs.voices, So = [...bl, ...ht.flatMap((e) => e.params)], Zt = new Map(So.map((e) => [e.id, e]));
function Oo() {
  const e = {};
  for (const t of So) e[t.id] = t.default;
  return e;
}
function lo(e, t) {
  const i = Zt.get(e);
  return !i || !Number.isFinite(t) ? NaN : Math.min(i.max, Math.max(i.min, Math.round(t)));
}
function xl(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e, i = t && typeof t == "object" && "values" in t ? t.values : t;
  if (!i || typeof i != "object") throw new Error("LXR state must be an object of parameter values");
  const o = Oo();
  for (const [n, s] of Object.entries(i)) {
    const a = lo(Number(n), Number(s));
    Number.isNaN(a) || (o[Number(n)] = a);
  }
  return o;
}
function hn(e, t) {
  const i = {};
  for (const o of So) {
    const n = e[o.id];
    n !== void 0 && n !== o.default && (i[String(o.id)] = n);
  }
  return { format: "lxr-browser", version: 1, ...t ? { name: t } : {}, values: i };
}
function gn(e, t) {
  if (e.labels && e.kind !== "int") return e.labels[t] ?? String(t);
  const i = e.min < 0 && t > 0 ? `+${t}` : String(t);
  return e.unit ? `${i} ${e.unit}` : i;
}
const _l = (e, t) => e.kind === "param" ? t.kind === "param" && e.id === t.id : t.kind === "algorithm" && e.voice === t.voice, Qt = Symbol("lxr-editor");
function wl(e) {
  const t = /* @__PURE__ */ Oi(Oo()), i = /* @__PURE__ */ et("Init"), o = /* @__PURE__ */ et(0), n = /* @__PURE__ */ et(null), s = /* @__PURE__ */ et(null), a = /* @__PURE__ */ new Map();
  let r = !1, l = 1, d = null;
  function u() {
    if (r = !1, !a.size) return;
    const p = [...a].map(([b, S]) => ({ id: b, value: S }));
    a.clear(), e.parameters(p, d ?? l++);
  }
  function m(p) {
    for (const [b, S] of Object.entries(p)) t[Number(b)] = S;
  }
  return {
    values: t,
    presetName: i,
    activity: o,
    history: n,
    hover: s,
    setHover(p, b = !1) {
      if (b) {
        s.value && p && _l(s.value, p) && (s.value = null);
        return;
      }
      s.value = p;
    },
    requestHistory: (p) => e.history(p),
    beginGesture() {
      u(), d = l++;
    },
    endGesture() {
      u(), d = null;
    },
    /** A user edit: stored and reported to the host (batched per task). */
    set(p, b) {
      const S = lo(p, b);
      Number.isNaN(S) || t[p] === S || (t[p] = S, a.set(p, S), r || (r = !0, queueMicrotask(u)));
    },
    /** A user-chosen whole patch (preset, Init): replaces everything and reports it. */
    applyValues(p, b) {
      a.clear(), m(p), i.value = b, e.preset(hn(t, b));
    },
    // Host-facing, silent.
    loadState(p) {
      m(xl(p));
      const b = typeof p == "string" ? JSON.parse(p) : p;
      i.value = b && typeof b.name == "string" ? b.name : "Untitled";
    },
    setParameters(p) {
      for (const { id: b, value: S } of p) {
        if (!Zt.has(b)) continue;
        const T = lo(b, S);
        Number.isNaN(T) || (t[b] = T);
      }
    },
    getState() {
      return hn(t, i.value);
    },
    getParameterValues() {
      const p = {};
      for (const [b, S] of Object.entries(t)) p[b] = S;
      return p;
    }
  };
}
const kl = { class: "visual" }, Fl = {
  key: 0,
  class: "seg"
}, Sl = ["aria-pressed", "onClick"], Ol = ["aria-label", "value"], Al = ["value"], Ml = { class: "kname" }, vn = /* @__PURE__ */ Ti({
  __name: "Choice",
  props: {
    id: {},
    name: {},
    width: {}
  },
  setup(e) {
    const t = e, i = ot(Qt), o = se(() => Zt.get(t.id)), n = se(() => t.name ?? o.value.name), s = se(() => o.value.labels ?? []), a = se(() => s.value.length === 2 && s.value.every((l) => l.length <= 4)), r = () => ({ kind: "param", id: t.id, name: n.value });
    return (l, d) => (N(), K("div", {
      class: "ctl choice",
      style: Gt(e.width ? { width: `${e.width}px` } : void 0),
      onPointerenter: d[1] || (d[1] = (u) => R(i).setHover(r())),
      onPointerleave: d[2] || (d[2] = (u) => R(i).setHover(r(), !0)),
      onFocusin: d[3] || (d[3] = (u) => R(i).setHover(r()))
    }, [
      H("div", kl, [
        a.value ? (N(), K("span", Fl, [
          (N(!0), K(ie, null, Qe(s.value, (u, m) => (N(), K("button", {
            key: m,
            "aria-pressed": R(i).values[e.id] === m,
            onClick: (p) => R(i).set(e.id, m)
          }, re(u), 9, Sl))), 128))
        ])) : (N(), K("select", {
          key: 1,
          "aria-label": n.value,
          value: R(i).values[e.id],
          onChange: d[0] || (d[0] = (u) => R(i).set(e.id, Number(u.target.value)))
        }, [
          (N(!0), K(ie, null, Qe(s.value, (u, m) => (N(), K("option", {
            key: m,
            value: m
          }, re(u), 9, Al))), 128))
        ], 40, Ol))
      ]),
      H("div", Ml, re(n.value), 1)
    ], 36));
  }
}), Tl = /* @__PURE__ */ JSON.parse(`{"kick":{"algorithm":"A pitched oscillator with a decaying pitch sweep, plus a second oscillator that either frequency-modulates it (with depth fading along the pitch envelope) or is mixed alongside it. An optional transient (a pitch snap, a phase offset or a short recorded click) is added, the mix passes through a resonant multimode filter, then an amp envelope, velocity, waveshaping drive and volume. Its defaults give a low sine with a strong downward sweep.","params":{"osc_coarse":"Main oscillator pitch in semitones; 0 is middle C (about 262 Hz) when played from C4, covering roughly 8 Hz to 12.5 kHz. Notes transpose it from C4.","osc_fine":"Fine tune of the main oscillator, about plus or minus half a semitone around Coarse.","osc_wave":"Main oscillator waveform: Sine, Triangle, Saw, Square, Noise (sample-and-hold noise pitched by Coarse, not affected by FM) or PWM (pulse set by the PWM knob).","osc_pwm":"Pulse width for the PWM waveform (made from two offset saws), on both the main and FM oscillators. Near 0 the pulse thins out to silence; 127 is close to square.","amp_attack":"Amp envelope rise time: 0 is instant, about 13 ms at 10, about 150 ms at 64, several seconds near the top. Its curve is the mirror of Slope.","amp_decay":"Amp envelope fall time: about 1.4 ms at 0, 0.5 s at 32, 1.5 s at 64, 4.5 s at 96. At 127 the sound never decays. Slope shapes the curve.","amp_slope":"Curve of the amp envelope. Around 64 the fade is linear; lower values drop fast with a long tail (snappy), higher values hold the level then fall away sharply (boxy, gated).","pitch_decay":"Pitch sweep fall time: about 1.4 ms at 0, 150 ms at 64, 450 ms at 96; at 127 it never falls. Also sets how fast FM depth fades.","pitch_slope":"Curve of the pitch sweep and FM fade. Low values drop fast then tail off; high values hold the pitch up longer. At 0 the sweep (and FM) disappears.","pitch_amount":"Depth of the pitch sweep at the start of each hit, on a square-law curve: up to 33x the set frequency (about 5 octaves) at 127, about 9x at 64.","velo_dest":"Chooses which parameter of this kick velocity modulates, by Velo Amt. The modulation is bipolar around the knob setting: hard hits push it up, soft hits pull it down.","velo_amount":"Depth of velocity modulation on Velo Dest. At full, a maximum-velocity hit adds up to the whole parameter range and a very soft hit subtracts it; velocity around 64 leaves it unchanged.","velo_volume":"When On, the hit's loudness follows velocity linearly. When Off every hit plays at the same level (velocity can still modulate Velo Dest).","fm_amount":"FM mode: modulation depth, growing with the square of the knob and fading along the pitch envelope. Mix mode: crossfade from main oscillator (0) to FM oscillator (127).","fm_freq":"Pitch of the second (FM) oscillator in semitones, same scale as Coarse (-60 is about 8 Hz). It follows played notes but has no pitch sweep or fine tune.","fm_wave":"Waveform of the second (FM) oscillator: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise) or PWM (shares the PWM knob).","fm_mode":"FM: the second oscillator frequency-modulates the main one, with depth fading along the pitch envelope. Mix: the two oscillators are simply added, balanced by FM Amt.","trans_wave":"Attack transient. Snap flicks the main oscillator's pitch upward; Offset shifts its start phase; the rest are short recorded clicks and hits (about 50 ms), mixed in before the filter and amp envelope.","trans_volume":"Transient amount: the recorded transient's level, or Snap's pitch-flick depth. For Offset it moves the main oscillator's start from its peak (0, clicky) to the zero crossing (127, soft).","trans_freq":"Playback speed of the recorded transients, from 0.25x at 0 to about 4x at 127 (normal speed near 25). For Snap it sets how quickly the pitch flick dies away; it does nothing for Offset.","filter_freq":"Filter cutoff on an exponential curve: about 150 Hz at 16, 1 kHz at 64, 5.6 kHz at 112, up to about 20 kHz. Filters the whole oscillator and transient mix before the amp envelope.","filter_reso":"Filter resonance. Rises with the knob, then from about 115 upward jumps to a very sharp, nearly self-oscillating peak. Except in Lowpass 2, resonance switches off with Cutoff at its very top.","filter_type":"Filter mode: Lowpass, Highpass, Bandpass, Unity BP (constant peak level), Notch, Peak, Lowpass 2 (a simpler alternative two-pole lowpass), or Off (bypassed). Filters the whole oscillator and transient mix before the amp envelope.","filter_drive":"Input gain into a soft saturator before the filter, about 0.4x at 0 to 6.4x at 127 (square-law), adding warmth and grit. Does nothing when the filter is Off.","lfo_rate":"Free-running LFO speed on a cubic curve: nearly stopped at 0, about 3.4 Hz at 32, 26 Hz at 64, up to 200 Hz. Ignored when LFO Sync is set to a division.","lfo_sync":"Locks the LFO to the host tempo. Off uses LFO Rate; otherwise one cycle per 4 bars (4/1), 2 bars, 1 bar (1/1), or 1/2, 1/3, 1/4, 1/6, 1/8, 1/12, 1/16, 1/32 of a bar.","lfo_amount":"LFO depth on LFO Dest. Bipolar: the target swings above and below its knob setting, up to the full parameter range at maximum, clipped at the ends.","lfo_wave":"LFO shape: Sine, Triangle, Saw Up, Saw Down, Square, Random (a new random level each cycle), Exp Up and Exp Down (cubic ramps).","lfo_retrigger":"When On, every hit of the kick restarts the LFO at the LFO Phase position. When Off the LFO runs freely.","lfo_offset":"Start position of the LFO cycle (0 to 127 covers the full cycle) used when Retrigger is On. Has no effect while Retrigger is Off.","lfo_target":"Chooses which parameter of this kick the LFO modulates. The value is updated every 64 samples (about 1.5 ms), so very fast rates step slightly.","volume":"Output level, linear from silent (0) to full (127).","pan":"Stereo position with an equal-power law, -63 hard left to 64 hard right. The position is captured at each hit, so changes take effect on the next hit.","decimation":"Reduces this voice's sample rate by sample-and-hold, adding aliasing and grit: 127 is the full rate, about 15.6 kHz at 96, 6.7 kHz at 64, 2.5 kHz at 32; at 0 the output freezes.","drive":"Waveshaping saturation after the amp envelope and before Volume. 0 is clean, the default 63 is moderate, 127 approaches hard clipping."}},"tom":{"algorithm":"A pitched oscillator with a decaying pitch sweep, plus a second oscillator that either frequency-modulates it (with depth fading along the pitch envelope) or is mixed alongside it. An optional transient (a pitch snap, a phase offset or a short recorded click) is added, the mix passes through a resonant multimode filter, then an amp envelope, velocity, waveshaping drive and volume. It is the same engine as the kick, with defaults tuned higher and a slower sweep.","params":{"osc_coarse":"Main oscillator pitch in semitones; 0 is middle C (about 262 Hz) when played from C4, covering roughly 8 Hz to 12.5 kHz. Notes transpose it from C4.","osc_fine":"Fine tune of the main oscillator, about plus or minus half a semitone around Coarse.","osc_wave":"Main oscillator waveform: Sine, Triangle, Saw, Square, Noise (sample-and-hold noise pitched by Coarse, not affected by FM) or PWM (pulse set by the PWM knob).","osc_pwm":"Pulse width for the PWM waveform (made from two offset saws), on both the main and FM oscillators. Near 0 the pulse thins out to silence; 127 is close to square.","amp_attack":"Amp envelope rise time: 0 is instant, about 13 ms at 10, about 150 ms at 64, several seconds near the top. Its curve is the mirror of Slope.","amp_decay":"Amp envelope fall time: about 1.4 ms at 0, 0.5 s at 32, 1.5 s at 64, 4.5 s at 96. At 127 the sound never decays. Slope shapes the curve.","amp_slope":"Curve of the amp envelope. Around 64 the fade is linear; lower values drop fast with a long tail (snappy), higher values hold the level then fall away sharply (boxy, gated).","pitch_decay":"Pitch sweep fall time: about 1.4 ms at 0, 150 ms at 64, 450 ms at 96; at 127 it never falls. Also sets how fast FM depth fades.","pitch_slope":"Curve of the pitch sweep and FM fade. Low values drop fast then tail off; high values hold the pitch up longer. At 0 the sweep (and FM) disappears.","pitch_amount":"Depth of the pitch sweep at the start of each hit, on a square-law curve: up to 33x the set frequency (about 5 octaves) at 127, about 9x at 64.","velo_dest":"Chooses which parameter of this tom velocity modulates, by Velo Amt. The modulation is bipolar around the knob setting: hard hits push it up, soft hits pull it down.","velo_amount":"Depth of velocity modulation on Velo Dest. At full, a maximum-velocity hit adds up to the whole parameter range and a very soft hit subtracts it; velocity around 64 leaves it unchanged.","velo_volume":"When On, the hit's loudness follows velocity linearly. When Off every hit plays at the same level (velocity can still modulate Velo Dest).","fm_amount":"FM mode: modulation depth, growing with the square of the knob and fading along the pitch envelope. Mix mode: crossfade from main oscillator (0) to FM oscillator (127).","fm_freq":"Pitch of the second (FM) oscillator in semitones, same scale as Coarse (-60 is about 8 Hz). It follows played notes but has no pitch sweep or fine tune.","fm_wave":"Waveform of the second (FM) oscillator: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise) or PWM (shares the PWM knob).","fm_mode":"FM: the second oscillator frequency-modulates the main one, with depth fading along the pitch envelope. Mix: the two oscillators are simply added, balanced by FM Amt.","trans_wave":"Attack transient. Snap flicks the main oscillator's pitch upward; Offset shifts its start phase; the rest are short recorded clicks and hits (about 50 ms), mixed in before the filter and amp envelope.","trans_volume":"Transient amount: the recorded transient's level, or Snap's pitch-flick depth. For Offset it moves the main oscillator's start from its peak (0, clicky) to the zero crossing (127, soft).","trans_freq":"Playback speed of the recorded transients, from 0.25x at 0 to about 4x at 127 (normal speed near 25). For Snap it sets how quickly the pitch flick dies away; it does nothing for Offset.","filter_freq":"Filter cutoff on an exponential curve: about 150 Hz at 16, 1 kHz at 64, 5.6 kHz at 112, up to about 20 kHz. Filters the whole oscillator and transient mix before the amp envelope.","filter_reso":"Filter resonance. Rises with the knob, then from about 115 upward jumps to a very sharp, nearly self-oscillating peak. Except in Lowpass 2, resonance switches off with Cutoff at its very top.","filter_type":"Filter mode: Lowpass, Highpass, Bandpass, Unity BP (constant peak level), Notch, Peak, Lowpass 2 (a simpler alternative two-pole lowpass), or Off (bypassed). Filters the whole oscillator and transient mix before the amp envelope.","filter_drive":"Input gain into a soft saturator before the filter, about 0.4x at 0 to 6.4x at 127 (square-law), adding warmth and grit. Does nothing when the filter is Off.","lfo_rate":"Free-running LFO speed on a cubic curve: nearly stopped at 0, about 3.4 Hz at 32, 26 Hz at 64, up to 200 Hz. Ignored when LFO Sync is set to a division.","lfo_sync":"Locks the LFO to the host tempo. Off uses LFO Rate; otherwise one cycle per 4 bars (4/1), 2 bars, 1 bar (1/1), or 1/2, 1/3, 1/4, 1/6, 1/8, 1/12, 1/16, 1/32 of a bar.","lfo_amount":"LFO depth on LFO Dest. Bipolar: the target swings above and below its knob setting, up to the full parameter range at maximum, clipped at the ends.","lfo_wave":"LFO shape: Sine, Triangle, Saw Up, Saw Down, Square, Random (a new random level each cycle), Exp Up and Exp Down (cubic ramps).","lfo_retrigger":"When On, every hit of the tom restarts the LFO at the LFO Phase position. When Off the LFO runs freely.","lfo_offset":"Start position of the LFO cycle (0 to 127 covers the full cycle) used when Retrigger is On. Has no effect while Retrigger is Off.","lfo_target":"Chooses which parameter of this tom the LFO modulates. The value is updated every 64 samples (about 1.5 ms), so very fast rates step slightly.","volume":"Output level, linear from silent (0) to full (127).","pan":"Stereo position with an equal-power law, -63 hard left to 64 hard right. The position is captured at each hit, so changes take effect on the next hit.","decimation":"Reduces this voice's sample rate by sample-and-hold, adding aliasing and grit: 127 is the full rate, about 15.6 kHz at 96, 6.7 kHz at 64, 2.5 kHz at 32; at 0 the output freezes.","drive":"Waveshaping saturation after the amp envelope and before Volume. 0 is clean, the default 63 is moderate, 127 approaches hard clipping."}},"snare":{"algorithm":"A tone oscillator with a decaying pitch sweep is crossfaded with sample-and-hold white noise at an adjustable rate; only the noise goes through the resonant multimode filter. An optional transient is added, then everything is shaped by an amp envelope that can repeat for flams and claps, velocity and volume, and finally a waveshaping drive.","params":{"osc_coarse":"Tone oscillator pitch in semitones; 0 is middle C (about 262 Hz) when played from C4. Notes transpose the tone; the noise does not follow notes.","osc_fine":"Fine tune of the tone oscillator, about plus or minus half a semitone around Coarse.","noise_freq":"Rate at which new random noise values are drawn, from 0 up to 22 kHz: high is bright hiss, low is grainy and dark. At 0 the noise stops.","noise_mix":"Balance between tone and noise: 0 is all tone oscillator, 127 is all noise, in between a linear crossfade.","osc_wave":"Tone oscillator waveform: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise) or PWM (pulse set by the PWM knob).","osc_pwm":"Pulse width when the tone waveform is PWM (made from two offset saws). Near 0 the pulse thins out to silence; 127 is close to square.","amp_attack":"Amp envelope rise time: 0 is instant, about 150 ms at 64, seconds near the top. When Repeat is above 0 there is no rise; Attack instead sets the length of each repeated burst.","amp_decay":"Amp envelope fall time for tone, noise and transient: about 1.4 ms at 0, 0.5 s at 32, 1.5 s at 64, 4.5 s at 96. At 127 it never decays.","amp_repeat":"Number of quick re-hits of the amp envelope before the main decay, for flams and claps; 0 is a single hit. Each burst lasts the Attack time.","amp_slope":"Curve of the amp envelope. Around 64 the fade is linear; lower values drop fast with a long tail (snappy), higher values hold the level then fall away sharply (boxy, gated).","pitch_decay":"Tone pitch sweep fall time: about 1.4 ms at 0, 150 ms at 64, 450 ms at 96; at 127 it never falls. The noise is not swept.","pitch_slope":"Curve of the tone's pitch sweep. Low values drop quickly then tail off; high values hold the pitch up longer before falling. At 0 the sweep is flattened to nothing.","pitch_amount":"Depth of the tone's pitch sweep at the start of each hit, on a square-law curve: up to 33x the set frequency (about 5 octaves) at 127, about 9x at 64.","velo_dest":"Chooses which parameter of this snare velocity modulates, by Velo Amt. The modulation is bipolar around the knob setting: hard hits push it up, soft hits pull it down.","velo_amount":"Depth of velocity modulation on Velo Dest. At full, a maximum-velocity hit adds up to the whole parameter range and a very soft hit subtracts it; velocity around 64 leaves it unchanged.","velo_volume":"When On, the hit's loudness follows velocity linearly. When Off every hit plays at the same level (velocity can still modulate Velo Dest).","trans_wave":"Attack transient. Snap flicks the tone oscillator's pitch upward; Offset shifts its start phase; the rest are short recorded clicks and hits (about 50 ms), added after the filter, under the amp envelope.","trans_volume":"Transient amount: the recorded transient's level, or Snap's pitch-flick depth. For Offset it moves the tone oscillator's start from its peak (0, clicky) to the zero crossing (127, soft).","trans_freq":"Playback speed of the recorded transients, from 0.25x at 0 to about 4x at 127 (normal speed near 25). For Snap it sets how quickly the pitch flick dies away; it does nothing for Offset.","filter_freq":"Filter cutoff on an exponential curve: about 150 Hz at 16, 1 kHz at 64, 5.6 kHz at 112, up to about 20 kHz. Filters the noise only; the tone and transient bypass it.","filter_reso":"Filter resonance. Rises with the knob, then from about 115 upward jumps to a very sharp, nearly self-oscillating peak. Except in Lowpass 2, resonance switches off with Cutoff at its very top.","filter_type":"Filter mode: Lowpass, Highpass, Bandpass, Unity BP (constant peak level), Notch, Peak, Lowpass 2 (a simpler alternative two-pole lowpass), or Off (bypassed). Filters the noise only; the tone and transient bypass it.","filter_drive":"Input gain into a soft saturator before the filter, about 0.4x at 0 to 6.4x at 127 (square-law), adding warmth and grit. Does nothing when the filter is Off.","lfo_rate":"Free-running LFO speed on a cubic curve: nearly stopped at 0, about 3.4 Hz at 32, 26 Hz at 64, up to 200 Hz. Ignored when LFO Sync is set to a division.","lfo_sync":"Locks the LFO to the host tempo. Off uses LFO Rate; otherwise one cycle per 4 bars (4/1), 2 bars, 1 bar (1/1), or 1/2, 1/3, 1/4, 1/6, 1/8, 1/12, 1/16, 1/32 of a bar.","lfo_amount":"LFO depth on LFO Dest. Bipolar: the target swings above and below its knob setting, up to the full parameter range at maximum, clipped at the ends.","lfo_wave":"LFO shape: Sine, Triangle, Saw Up, Saw Down, Square, Random (a new random level each cycle), Exp Up and Exp Down (cubic ramps).","lfo_retrigger":"When On, every hit of the snare restarts the LFO at the LFO Phase position. When Off the LFO runs freely.","lfo_offset":"Start position of the LFO cycle (0 to 127 covers the full cycle) used when Retrigger is On. Has no effect while Retrigger is Off.","lfo_target":"Chooses which parameter of this snare the LFO modulates. The value is updated every 64 samples (about 1.5 ms), so very fast rates step slightly.","volume":"Output level, linear from silent (0) to full (127). It sits before Drive, so lower Volume also drives the saturator less.","pan":"Stereo position with an equal-power law, -63 hard left to 64 hard right. The position is captured at each hit, so changes take effect on the next hit.","decimation":"Reduces this voice's sample rate by sample-and-hold, adding aliasing and grit: 127 is the full rate, about 15.6 kHz at 96, 6.7 kHz at 64, 2.5 kHz at 32; at 0 the output freezes.","drive":"Waveshaping saturation at the very end of the voice, after Volume. 0 is clean, the default 63 is moderate, 127 approaches hard clipping."}},"cymbal":{"algorithm":"Two modulator oscillators are summed and frequency-modulate a carrier oscillator, giving clangorous metallic spectra. The FM tone passes through a resonant multimode filter, an optional transient is added, and an amp envelope (with optional repeats), velocity and volume shape it before a final waveshaping drive.","params":{"osc_coarse":"Carrier oscillator pitch in semitones; 0 is middle C (about 262 Hz) when played from C4. Notes transpose the carrier and both modulators from C4.","osc_fine":"Fine tune of the carrier oscillator (the modulators are not affected), about plus or minus half a semitone around Coarse.","osc_wave":"Carrier waveform, the oscillator the two modulators frequency-modulate: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, which ignores FM) or PWM.","osc_pwm":"Pulse width shared by the carrier and both modulators whenever their wave is PWM. Near 0 the pulse thins out to silence; 127 is close to square.","amp_attack":"Amp envelope rise time: 0 is instant, about 150 ms at 64, seconds near the top. When Repeat is above 0 there is no rise; Attack instead sets the length of each repeated burst.","amp_decay":"Amp envelope fall time: about 1.4 ms at 0, 0.5 s at 32, 1.5 s at 64, 4.5 s at 96, around 9 s at 110. At 127 it never decays.","amp_repeat":"Number of quick re-hits of the amp envelope before the main decay, for flams and clap-like bursts; 0 is a single hit. Each burst lasts the Attack time.","amp_slope":"Curve of the amp envelope. Around 64 the fade is linear; lower values drop fast with a long tail (snappy), higher values hold the level then fall away sharply (boxy, gated).","velo_dest":"Chooses which parameter of this cymbal velocity modulates, by Velo Amt. The modulation is bipolar around the knob setting: hard hits push it up, soft hits pull it down.","velo_amount":"Depth of velocity modulation on Velo Dest. At full, a maximum-velocity hit adds up to the whole parameter range and a very soft hit subtracts it; velocity around 64 leaves it unchanged.","velo_volume":"When On, the hit's loudness follows velocity linearly. When Off every hit plays at the same level (velocity can still modulate Velo Dest).","mod1_freq":"Pitch of modulator 1 in semitones (same scale as Coarse, -60 is about 8 Hz); follows played notes. Its ratio to the carrier sets how metallic or noisy the tone is.","mod2_freq":"Pitch of modulator 2 in semitones (same scale as Coarse); follows played notes. Summed with modulator 1 to frequency-modulate the carrier.","mod1_gain":"Level of modulator 1, and so how strongly it frequency-modulates the carrier. 0 removes its contribution.","mod2_gain":"Level of modulator 2, and so how strongly it frequency-modulates the carrier. 0 removes its contribution.","mod1_wave":"Waveform of modulator 1: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, for noisy FM) or PWM.","mod2_wave":"Waveform of modulator 2: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, for noisy FM) or PWM.","trans_wave":"Attack transient. Snap flicks the carrier oscillator's pitch upward; Offset shifts its start phase; the rest are short recorded clicks and hits (about 50 ms), added after the filter, under the amp envelope.","trans_volume":"Transient amount: the recorded transient's level, or Snap's pitch-flick depth. For Offset it moves the carrier's start from its peak (0, clicky) to the zero crossing (127, soft).","trans_freq":"Playback speed of the recorded transients, from 0.25x at 0 to about 4x at 127 (normal speed near 25). For Snap it sets how quickly the pitch flick dies away; it does nothing for Offset.","filter_freq":"Filter cutoff on an exponential curve: about 150 Hz at 16, 1 kHz at 64, 5.6 kHz at 112, up to about 20 kHz. Filters the FM tone only; the transient bypasses it.","filter_reso":"Filter resonance. Rises with the knob, then from about 115 upward jumps to a very sharp, nearly self-oscillating peak. Except in Lowpass 2, resonance switches off with Cutoff at its very top.","filter_type":"Filter mode: Lowpass, Highpass, Bandpass, Unity BP (constant peak level), Notch, Peak, Lowpass 2 (a simpler alternative two-pole lowpass), or Off (bypassed). Filters the FM tone only; the transient bypasses it.","filter_drive":"Input gain into a soft saturator before the filter, about 0.4x at 0 to 6.4x at 127 (square-law), adding warmth and grit. Does nothing when the filter is Off.","lfo_rate":"Free-running LFO speed on a cubic curve: nearly stopped at 0, about 3.4 Hz at 32, 26 Hz at 64, up to 200 Hz. Ignored when LFO Sync is set to a division.","lfo_sync":"Locks the LFO to the host tempo. Off uses LFO Rate; otherwise one cycle per 4 bars (4/1), 2 bars, 1 bar (1/1), or 1/2, 1/3, 1/4, 1/6, 1/8, 1/12, 1/16, 1/32 of a bar.","lfo_amount":"LFO depth on LFO Dest. Bipolar: the target swings above and below its knob setting, up to the full parameter range at maximum, clipped at the ends.","lfo_wave":"LFO shape: Sine, Triangle, Saw Up, Saw Down, Square, Random (a new random level each cycle), Exp Up and Exp Down (cubic ramps).","lfo_retrigger":"When On, every hit of the cymbal restarts the LFO at the LFO Phase position. When Off the LFO runs freely.","lfo_offset":"Start position of the LFO cycle (0 to 127 covers the full cycle) used when Retrigger is On. Has no effect while Retrigger is Off.","lfo_target":"Chooses which parameter of this cymbal the LFO modulates. The value is updated every 64 samples (about 1.5 ms), so very fast rates step slightly.","volume":"Output level, linear from silent (0) to full (127). It sits before Drive, so lower Volume also drives the saturator less.","pan":"Stereo position with an equal-power law, -63 hard left to 64 hard right. The position is captured at each hit, so changes take effect on the next hit.","decimation":"Reduces this voice's sample rate by sample-and-hold, adding aliasing and grit: 127 is the full rate, about 15.6 kHz at 96, 6.7 kHz at 64, 2.5 kHz at 32; at 0 the output freezes.","drive":"Waveshaping saturation at the very end of the voice, after Volume. 0 is clean, the default 63 is moderate, 127 approaches hard clipping."}},"hihat":{"algorithm":"Two modulator oscillators are summed and frequency-modulate a carrier oscillator (at half the cymbal's output level), giving metallic, noisy spectra. The FM tone passes through a resonant multimode filter, an optional transient is added, and an amp envelope, velocity and volume shape it before a final waveshaping drive.","params":{"osc_coarse":"Carrier oscillator pitch in semitones; 0 is middle C (about 262 Hz) when played from C4. Notes transpose the carrier and both modulators from C4.","osc_fine":"Fine tune of the carrier oscillator (the modulators are not affected), about plus or minus half a semitone around Coarse.","osc_wave":"Carrier waveform, the oscillator the two modulators frequency-modulate: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, which ignores FM) or PWM.","osc_pwm":"Pulse width shared by the carrier and both modulators whenever their wave is PWM. Near 0 the pulse thins out to silence; 127 is close to square.","amp_attack":"Amp envelope rise time: 0 is instant, about 13 ms at 10, about 150 ms at 64, several seconds near the top. Its curve is the mirror of Slope.","amp_decay":"Amp envelope fall time (this plays the closed-hat trigger): about 1.4 ms at 0, 125 ms at 10, 0.5 s at 32, 1.5 s at 64. At 127 it never decays.","amp_slope":"Curve of the amp envelope. Around 64 the fade is linear; lower values drop fast with a long tail (snappy), higher values hold the level then fall away sharply (boxy, gated).","velo_dest":"Chooses which parameter of this hihat velocity modulates, by Velo Amt. The modulation is bipolar around the knob setting: hard hits push it up, soft hits pull it down.","velo_amount":"Depth of velocity modulation on Velo Dest. At full, a maximum-velocity hit adds up to the whole parameter range and a very soft hit subtracts it; velocity around 64 leaves it unchanged.","velo_volume":"When On, the hit's loudness follows velocity linearly. When Off every hit plays at the same level (velocity can still modulate Velo Dest).","mod1_freq":"Pitch of modulator 1 in semitones (same scale as Coarse, -60 is about 8 Hz); follows played notes. Its ratio to the carrier sets how metallic or noisy the tone is.","mod2_freq":"Pitch of modulator 2 in semitones (same scale as Coarse); follows played notes. Summed with modulator 1 to frequency-modulate the carrier.","mod1_gain":"Level of modulator 1, and so how strongly it frequency-modulates the carrier. 0 removes its contribution.","mod2_gain":"Level of modulator 2, and so how strongly it frequency-modulates the carrier. 0 removes its contribution.","mod1_wave":"Waveform of modulator 1: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, for noisy FM) or PWM.","mod2_wave":"Waveform of modulator 2: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, for noisy FM) or PWM.","trans_wave":"Attack transient. Snap flicks the carrier oscillator's pitch upward; Offset shifts its start phase; the rest are short recorded clicks and hits (about 50 ms), added after the filter, under the amp envelope.","trans_volume":"Transient amount: the recorded transient's level, or Snap's pitch-flick depth. For Offset it moves the carrier's start from its peak (0, clicky) to the zero crossing (127, soft).","trans_freq":"Playback speed of the recorded transients, from 0.25x at 0 to about 4x at 127 (normal speed near 25). For Snap it sets how quickly the pitch flick dies away; it does nothing for Offset.","filter_freq":"Filter cutoff on an exponential curve: about 150 Hz at 16, 1 kHz at 64, 5.6 kHz at 112, up to about 20 kHz. Filters the FM tone only; the transient bypasses it.","filter_reso":"Filter resonance. Rises with the knob, then from about 115 upward jumps to a very sharp, nearly self-oscillating peak. Except in Lowpass 2, resonance switches off with Cutoff at its very top.","filter_type":"Filter mode: Lowpass, Highpass, Bandpass, Unity BP (constant peak level), Notch, Peak, Lowpass 2 (a simpler alternative two-pole lowpass), or Off (bypassed). Filters the FM tone only; the transient bypasses it.","filter_drive":"Input gain into a soft saturator before the filter, about 0.4x at 0 to 6.4x at 127 (square-law), adding warmth and grit. Does nothing when the filter is Off.","lfo_rate":"Free-running LFO speed on a cubic curve: nearly stopped at 0, about 3.4 Hz at 32, 26 Hz at 64, up to 200 Hz. Ignored when LFO Sync is set to a division.","lfo_sync":"Locks the LFO to the host tempo. Off uses LFO Rate; otherwise one cycle per 4 bars (4/1), 2 bars, 1 bar (1/1), or 1/2, 1/3, 1/4, 1/6, 1/8, 1/12, 1/16, 1/32 of a bar.","lfo_amount":"LFO depth on LFO Dest. Bipolar: the target swings above and below its knob setting, up to the full parameter range at maximum, clipped at the ends.","lfo_wave":"LFO shape: Sine, Triangle, Saw Up, Saw Down, Square, Random (a new random level each cycle), Exp Up and Exp Down (cubic ramps).","lfo_retrigger":"When On, every hit of the hihat restarts the LFO at the LFO Phase position. When Off the LFO runs freely.","lfo_offset":"Start position of the LFO cycle (0 to 127 covers the full cycle) used when Retrigger is On. Has no effect while Retrigger is Off.","lfo_target":"Chooses which parameter of this hihat the LFO modulates. The value is updated every 64 samples (about 1.5 ms), so very fast rates step slightly.","volume":"Output level, linear from silent (0) to full (127). It sits before Drive, so lower Volume also drives the saturator less.","pan":"Stereo position with an equal-power law, -63 hard left to 64 hard right. The position is captured at each hit, so changes take effect on the next hit.","decimation":"Reduces this voice's sample rate by sample-and-hold, adding aliasing and grit: 127 is the full rate, about 15.6 kHz at 96, 6.7 kHz at 64, 2.5 kHz at 32; at 0 the output freezes.","drive":"Waveshaping saturation at the very end of the voice, after Volume. 0 is clean, the default 63 is moderate, 127 approaches hard clipping."}}}`), Pl = {
  voices: Tl
}, yn = Pl.voices, bn = {
  [be.voice]: "Which drum voice this instrument plays. Each voice keeps its own settings, so you can switch back and forth without losing a sound.",
  [be.keyTrack]: "On: the played note transposes the voice around C4, so a piano roll can play it melodically. Off: every note plays the voice at its set pitch.",
  [be.gain]: "Output level after the voice, in dB. A mixing control: presets do not change it.",
  [be.tempo]: "Tempo for tempo-synced LFO rates (LFO Sync). Hosts usually set this to the transport tempo."
};
function Cl(e) {
  var o, n;
  if (e.kind === "algorithm") {
    const s = ht[e.voice];
    return s ? { title: s.name, text: ((o = yn[s.id]) == null ? void 0 : o.algorithm) ?? "" } : null;
  }
  if (e.id in bn) return { title: e.name, text: bn[e.id] };
  const t = Zt.get(e.id), i = ht[Math.floor(e.id / 1e3) - 1];
  return !t || !i ? null : { title: e.name, text: ((n = yn[i.id]) == null ? void 0 : n.params[t.symbol]) ?? "" };
}
const Ll = {
  class: "info",
  "aria-live": "polite"
}, Rl = {
  key: 1,
  class: "hint"
}, Dl = /* @__PURE__ */ Ti({
  __name: "InfoBox",
  props: {
    placeholder: {}
  },
  setup(e) {
    const t = ot(Qt), i = se(() => t.hover.value ? Cl(t.hover.value) : null);
    return (o, n) => (N(), K("div", Ll, [
      i.value ? (N(), K(ie, { key: 0 }, [
        H("b", null, re(i.value.title), 1),
        As(" " + re(i.value.text), 1)
      ], 64)) : (N(), K("span", Rl, re(e.placeholder), 1))
    ]));
  }
}), El = 200, Hl = 10;
function ql(e, t, i) {
  if (e.button !== 0) return;
  e.preventDefault();
  const o = e.currentTarget;
  try {
    o == null || o.setPointerCapture(e.pointerId);
  } catch {
  }
  let n = e.clientY, s = 0;
  const a = (l) => {
    if (l.pointerId !== e.pointerId) return;
    const d = n - l.clientY;
    n = l.clientY, s += (l.shiftKey ? d / Hl : d) / El, t(s);
  }, r = (l) => {
    if (!(l instanceof PointerEvent && l.pointerId !== e.pointerId)) {
      window.removeEventListener("pointermove", a, !0), window.removeEventListener("pointerup", r, !0), window.removeEventListener("pointercancel", r, !0), window.removeEventListener("blur", r);
      try {
        o != null && o.hasPointerCapture(e.pointerId) && o.releasePointerCapture(e.pointerId);
      } catch {
      }
      i == null || i();
    }
  };
  window.addEventListener("pointermove", a, !0), window.addEventListener("pointerup", r, !0), window.addEventListener("pointercancel", r, !0), window.addEventListener("blur", r);
}
const bt = -135, Xi = 135;
function bi(e, t, i, o) {
  const n = (o - 90) * Math.PI / 180;
  return [e + i * Math.cos(n), t + i * Math.sin(n)];
}
function xn(e, t, i, o, n) {
  n < o && ([o, n] = [n, o]), n - o < 0.5 && (n = o + 0.5);
  const [s, a] = bi(e, t, i, o), [r, l] = bi(e, t, i, n);
  return `M${s.toFixed(2)} ${a.toFixed(2)}A${i} ${i} 0 ${n - o > 180 ? 1 : 0} 1 ${r.toFixed(2)} ${l.toFixed(2)}`;
}
const Wl = { class: "visual" }, Vl = ["width", "height", "viewBox", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"], Nl = ["stroke-width", "d"], Il = ["stroke-width", "d"], $l = ["cx", "cy", "r"], zl = ["x1", "y1", "x2", "y2"], Kl = { class: "kname" }, Bl = ["aria-label", "onKeydown"], _n = /* @__PURE__ */ Ti({
  __name: "Knob",
  props: {
    id: {},
    name: {},
    size: {}
  },
  setup(e) {
    const t = e, i = ot(Qt), o = se(() => Zt.get(t.id)), n = se(() => t.name ?? o.value.name), s = se(() => i.values[t.id]), a = (P) => (P - o.value.min) / (o.value.max - o.value.min), r = (P) => o.value.min + (o.value.max - o.value.min) * Math.min(1, Math.max(0, P)), l = se(() => t.size === "big" ? 46 : t.size === "small" ? 26 : 32), d = se(() => l.value + 8), u = se(() => t.size === "big" ? 4 : 3), m = se(() => bt + Math.min(1, Math.max(0, a(s.value))) * (Xi - bt)), p = se(() => {
      const P = d.value / 2, W = l.value / 2, te = u.value, Ke = o.value.min < 0 && o.value.max > 0 ? bt + a(0) * (Xi - bt) : bt, [at, gt] = bi(P, P, W * 0.55, m.value), [vt, St] = bi(P, P, W - te, m.value);
      return { c: P, r: W, w: te, track: xn(P, P, W, bt, Xi), value: xn(P, P, W, Ke, m.value), ptr: { x1: at, y1: gt, x2: vt, y2: St } };
    }), b = () => ({ kind: "param", id: t.id, name: n.value }), S = /* @__PURE__ */ et(!1);
    function T(P) {
      if (P.button !== 0) return;
      if (P.altKey) {
        i.set(t.id, o.value.default);
        return;
      }
      const W = a(s.value);
      S.value = !0, i.beginGesture();
      const te = P.currentTarget;
      ql(P, (Ce) => i.set(t.id, r(W + Ce)), () => {
        var Ce;
        S.value = !1, (Ce = te.closest(".knob")) != null && Ce.matches(":hover") || i.setHover(b(), !0), i.endGesture();
      });
    }
    function Q(P) {
      const W = P.key === "PageUp" || P.key === "PageDown", te = P.key === "ArrowUp" || P.key === "ArrowRight" || P.key === "PageUp" ? 1 : P.key === "ArrowDown" || P.key === "ArrowLeft" || P.key === "PageDown" ? -1 : 0;
      if (te) i.set(t.id, s.value + te * (W ? 10 : 1));
      else if (P.key === "Home") i.set(t.id, o.value.min);
      else if (P.key === "End") i.set(t.id, o.value.max);
      else if (P.key === "Delete" || P.key === "Backspace") i.set(t.id, o.value.default);
      else if (P.key === "Enter") M();
      else return;
      P.preventDefault();
    }
    const z = /* @__PURE__ */ et(!1), q = /* @__PURE__ */ et(""), $ = /* @__PURE__ */ et();
    async function M() {
      var P, W;
      q.value = String(s.value), z.value = !0, await Jn(), (P = $.value) == null || P.focus(), (W = $.value) == null || W.select();
    }
    function ee() {
      if (!z.value) return;
      z.value = !1;
      const P = Number.parseFloat(q.value);
      Number.isFinite(P) && i.set(t.id, P);
    }
    return (P, W) => (N(), K("div", {
      class: Xt(["ctl knob", { big: e.size === "big", dragging: S.value }]),
      onPointerenter: W[2] || (W[2] = (te) => R(i).setHover(b())),
      onPointerleave: W[3] || (W[3] = (te) => !S.value && R(i).setHover(b(), !0)),
      onFocusin: W[4] || (W[4] = (te) => R(i).setHover(b()))
    }, [
      H("div", Wl, [
        (N(), K("svg", {
          class: "dial",
          width: d.value,
          height: d.value,
          viewBox: `0 0 ${d.value} ${d.value}`,
          tabindex: "0",
          role: "slider",
          "aria-label": n.value,
          "aria-valuemin": o.value.min,
          "aria-valuemax": o.value.max,
          "aria-valuenow": s.value,
          "aria-valuetext": R(gn)(o.value, s.value),
          onPointerdown: T,
          onDblclick: M,
          onKeydown: Q
        }, [
          H("path", {
            class: "trk",
            "stroke-width": p.value.w,
            d: p.value.track
          }, null, 8, Nl),
          H("path", {
            class: "val",
            "stroke-width": p.value.w,
            d: p.value.value
          }, null, 8, Il),
          H("circle", {
            class: "cap",
            cx: p.value.c,
            cy: p.value.c,
            r: p.value.r - p.value.w - 2
          }, null, 8, $l),
          H("line", {
            class: "ptr",
            x1: p.value.ptr.x1,
            y1: p.value.ptr.y1,
            x2: p.value.ptr.x2,
            y2: p.value.ptr.y2
          }, null, 8, zl)
        ], 40, Vl))
      ]),
      H("div", Kl, re(n.value), 1),
      z.value ? Pa((N(), K("input", {
        key: 0,
        ref_key: "input",
        ref: $,
        "onUpdate:modelValue": W[0] || (W[0] = (te) => q.value = te),
        class: "kval kedit",
        "aria-label": `${n.value} value`,
        onKeydown: [
          mn(dn(ee, ["prevent"]), ["enter"]),
          W[1] || (W[1] = mn(dn((te) => z.value = !1, ["prevent"]), ["escape"]))
        ],
        onBlur: ee
      }, null, 40, Bl)), [
        [rl, q.value]
      ]) : (N(), K("div", {
        key: 1,
        class: "kval",
        onDblclick: M
      }, re(R(gn)(o.value, s.value)), 33))
    ], 34));
  }
}), D = (e, t, i = !1) => ({ symbol: e, label: t, wide: i }), jl = [
  {
    title: "Source",
    sections: [
      { key: "osc", title: "Oscillator", controls: [D("osc_wave", "Wave"), D("osc_coarse", "Coarse"), D("osc_fine", "Fine"), D("osc_pwm", "PWM")] },
      { key: "noise", title: "Noise", controls: [D("noise_freq", "Freq"), D("noise_mix", "Mix")] },
      {
        key: "modosc",
        title: "Mod Oscillators",
        breaks: ["mod2_wave"],
        controls: [
          D("mod1_wave", "1 Wave"),
          D("mod1_freq", "1 Freq"),
          D("mod1_gain", "1 Gain"),
          D("mod2_wave", "2 Wave"),
          D("mod2_freq", "2 Freq"),
          D("mod2_gain", "2 Gain")
        ]
      },
      { key: "pitch", title: "Pitch Env", controls: [D("pitch_amount", "Amount"), D("pitch_decay", "Decay"), D("pitch_slope", "Slope")] },
      { key: "fm", title: "FM", controls: [D("fm_mode", "Mode"), D("fm_wave", "Wave"), D("fm_amount", "Amount"), D("fm_freq", "Freq")] },
      { key: "click", title: "Click", controls: [D("trans_wave", "Wave"), D("trans_volume", "Level"), D("trans_freq", "Speed")] }
    ]
  },
  {
    title: "Shape",
    sections: [
      { key: "aeg", title: "Amp Env", controls: [D("amp_attack", "Attack"), D("amp_decay", "Decay"), D("amp_repeat", "Repeat"), D("amp_slope", "Slope")] },
      { key: "filter", title: "Filter", controls: [D("filter_type", "Type"), D("filter_freq", "Cutoff"), D("filter_reso", "Reso"), D("filter_drive", "Drive")] },
      { key: "mix", title: "Output", controls: [D("drive", "Drive"), D("decimation", "Decimate"), D("pan", "Pan"), D("volume", "Volume")] }
    ]
  },
  {
    title: "Modulation",
    sections: [
      {
        key: "lfo",
        title: "LFO",
        controls: [
          D("lfo_wave", "Wave"),
          D("lfo_sync", "Sync"),
          D("lfo_rate", "Rate"),
          D("lfo_amount", "Amount"),
          D("lfo_target", "Destination", !0),
          D("lfo_retrigger", "Retrig"),
          D("lfo_offset", "Phase")
        ]
      },
      { key: "velocity", title: "Velocity", controls: [D("velo_volume", "→ Volume"), D("velo_dest", "Destination", !0), D("velo_amount", "Amount")] }
    ]
  }
];
function Ds(e) {
  return e.wide ? 128 : e.param.kind === "enum" ? 80 : 58;
}
function Ul(e) {
  const t = new Map(e.params.map((n) => [n.symbol, n])), i = /* @__PURE__ */ new Set(), o = jl.map((n) => ({
    title: n.title,
    sections: n.sections.map((s) => {
      var r;
      const a = [];
      for (const l of s.controls) {
        const d = t.get(l.symbol);
        d && (i.add(l.symbol), a.push({ param: d, label: l.label, wide: !!l.wide, breakBefore: !!((r = s.breaks) != null && r.includes(l.symbol)) }));
      }
      return { key: s.key, title: s.title, controls: a, units: 0 };
    })
  }));
  for (const n of e.params) {
    if (i.has(n.symbol)) continue;
    const s = o.flatMap((r) => r.sections);
    (s.find((r) => r.key === n.section && r.controls.length) ?? s.find((r) => r.key === "mix")).controls.push({ param: n, label: n.name, wide: !1, breakBefore: !1 });
  }
  for (const n of o) {
    n.sections = n.sections.filter((s) => s.controls.length);
    for (const s of n.sections) s.units = s.controls.reduce((a, r) => a + Ds(r) + 6, -6);
  }
  return o;
}
const Gl = /* @__PURE__ */ JSON.parse('[{"voice":0,"name":"808 Long Boom","category":"808","tags":["long","boomy","clean"],"values":{"1000":-31,"1002":0,"1005":58,"1006":55,"1007":22,"1008":30,"1009":40}},{"voice":0,"name":"808 Short Thump","category":"808","tags":["short","punchy","clean"],"values":{"1000":-29,"1005":30,"1006":46,"1007":18,"1009":45,"1017":2,"1018":40,"1019":90}},{"voice":0,"name":"909 Hard","category":"909","tags":["punchy","bright","dirty"],"values":{"1000":-26,"1002":1,"1005":30,"1007":20,"1009":85,"1017":3,"1018":110,"1019":60,"1023":50,"1034":100}},{"voice":0,"name":"909 Punch","category":"909","tags":["punchy","short"],"values":{"1000":-27,"1002":1,"1005":26,"1006":40,"1007":16,"1008":20,"1009":75,"1017":2,"1018":90,"1019":70,"1034":85}},{"voice":0,"name":"Acoustic Felt","category":"Acoustic","tags":["short","soft","dark"],"values":{"1000":-24,"1005":20,"1006":35,"1007":12,"1009":25,"1017":5,"1018":80,"1019":100,"1020":70,"1021":10}},{"voice":0,"name":"Acoustic Room","category":"Acoustic","tags":["long","soft"],"values":{"1000":-25,"1005":38,"1007":14,"1009":30,"1013":15,"1015":4,"1016":1,"1017":10,"1018":70,"1019":90,"1020":95}},{"voice":0,"name":"Crunch","category":"Lo-Fi","tags":["lo-fi","dirty","short"],"values":{"1000":-27,"1005":25,"1007":16,"1009":60,"1033":75,"1034":90}},{"voice":0,"name":"Driven 808","category":"Distorted","tags":["long","dirty","boomy"],"values":{"1000":-31,"1005":55,"1006":55,"1007":22,"1009":40,"1020":90,"1023":70,"1031":110,"1034":120}},{"voice":0,"name":"Dusty","category":"Lo-Fi","tags":["lo-fi","dark","soft"],"values":{"1000":-28,"1005":30,"1007":15,"1009":35,"1020":60,"1033":95}},{"voice":0,"name":"FM Metal Kick","category":"FM","tags":["metallic","bright"],"values":{"1000":-26,"1005":25,"1007":15,"1009":55,"1013":80,"1014":7,"1015":3}},{"voice":0,"name":"FM Thump","category":"FM","tags":["punchy","pitched"],"values":{"1000":-27,"1005":28,"1007":18,"1009":50,"1013":45,"1014":-10}},{"voice":0,"name":"Gabber","category":"Distorted","tags":["dirty","punchy"],"values":{"1000":-24,"1002":3,"1005":35,"1007":22,"1009":90,"1020":75,"1023":110,"1031":105,"1034":127}},{"voice":0,"name":"Kick Herm 01 Key Locked","category":"909","tags":["punchy","short","clean"],"values":{"1000":-27,"1002":0,"1004":0,"1005":24,"1006":25,"1007":16,"1008":25,"1009":60,"1017":2,"1018":55,"1019":70,"1034":0}},{"voice":0,"name":"Kick Herm 02 FM Hard","category":"FM","tags":["punchy","short","bright"],"values":{"1000":-27,"1002":0,"1004":0,"1005":17,"1006":30,"1007":11,"1008":25,"1009":65,"1013":95,"1014":10,"1017":2,"1018":60,"1019":75,"1034":0}},{"voice":0,"name":"Kick Herm 03 Click Forward","category":"909","tags":["short","punchy","clean"],"values":{"1000":-28,"1002":0,"1004":0,"1005":14,"1006":20,"1007":10,"1008":25,"1009":70,"1017":0,"1018":90,"1019":85,"1034":0}},{"voice":0,"name":"Kick Herm 04 Sub Drop","category":"Sub","tags":["boomy","long","clean"],"values":{"1000":-31,"1002":0,"1004":0,"1005":60,"1006":60,"1007":38,"1008":20,"1009":100,"1017":2,"1018":35,"1019":60,"1034":0}},{"voice":0,"name":"Kick Herm 05 Light Drive","category":"Distorted","tags":["soft","dirty"],"values":{"1000":-27,"1002":0,"1004":0,"1005":26,"1006":25,"1007":16,"1008":25,"1009":60,"1017":2,"1018":55,"1019":70,"1020":90,"1023":40,"1034":30}},{"voice":0,"name":"Laser Zap","category":"FX","tags":["pitched","bright"],"values":{"1000":-12,"1005":40,"1007":45,"1008":60,"1009":127}},{"voice":0,"name":"Maquina Kick 01 Punch","category":"909","tags":["punchy","clean"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":20,"1008":25,"1009":60,"1017":2,"1018":50}},{"voice":0,"name":"Maquina Kick 02 Rumble","category":"Sub","tags":["long","boomy"],"values":{"1000":-32,"1002":0,"1004":0,"1005":66,"1006":60,"1007":30,"1008":20,"1009":30,"1017":2,"1018":30}},{"voice":0,"name":"Maquina Kick 03 Driven","category":"Distorted","tags":["dirty","punchy"],"values":{"1000":-24,"1002":3,"1004":0,"1005":30,"1006":20,"1007":20,"1009":90,"1020":75,"1023":110,"1031":105,"1034":70}},{"voice":0,"name":"Recipe 808 Boom","category":"808","tags":["long","boomy","clean"],"values":{"1000":-30,"1002":0,"1004":0,"1005":58,"1006":25,"1007":25,"1008":25,"1009":35,"1017":2,"1018":25}},{"voice":0,"name":"Recipe FM Attack","category":"FM","tags":["punchy","bright"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":25,"1008":25,"1009":45,"1013":45,"1014":10,"1015":0,"1016":0}},{"voice":0,"name":"Recipe Kick","category":"909","tags":["punchy","clean"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":25,"1008":25,"1009":45,"1017":2,"1018":55}},{"voice":0,"name":"Recipe Peak Click","category":"909","tags":["punchy","bright"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":25,"1008":25,"1009":45,"1017":2,"1018":80,"1020":100,"1021":70,"1022":5}},{"voice":0,"name":"Recipe Soft Kick","category":"Acoustic","tags":["soft"],"values":{"1000":-27,"1002":0,"1004":7,"1005":28,"1006":25,"1007":22,"1008":25,"1009":30}},{"voice":0,"name":"SOS 808","category":"808","tags":["long","boomy"],"values":{"1000":-31,"1002":0,"1004":0,"1005":65,"1006":20,"1007":70,"1008":40,"1009":3,"1010":10,"1011":10,"1012":1,"1017":2,"1018":20}},{"voice":0,"name":"SOS 909","category":"909","tags":["punchy"],"values":{"1000":-28,"1002":0,"1004":0,"1005":30,"1006":30,"1007":35,"1008":30,"1009":50,"1010":10,"1011":40,"1012":1,"1017":2,"1018":70}},{"voice":0,"name":"Sub Drop","category":"Sub","tags":["long","boomy","clean"],"values":{"1000":-35,"1005":66,"1006":65,"1007":35,"1009":20}},{"voice":0,"name":"Sub Pulse","category":"Sub","tags":["short","boomy"],"values":{"1000":-32,"1005":40,"1007":15,"1009":30,"1020":60}},{"voice":0,"name":"Wobble","category":"FX","tags":["modulated","long"],"values":{"1000":-29,"1005":55,"1006":55,"1024":90,"1026":40,"1027":0,"1028":1,"1030":1}},{"voice":1,"name":"808 Tom High","category":"808","tags":["pitched","clean","short"],"values":{"2000":-10,"2005":30,"2007":20,"2009":35}},{"voice":1,"name":"808 Tom Low","category":"808","tags":["long","boomy","clean"],"values":{"2000":-22,"2005":40,"2007":25,"2009":35}},{"voice":1,"name":"808 Tom Mid","category":"808","tags":["pitched","clean"],"values":{"2000":-16,"2005":35,"2007":22,"2009":35}},{"voice":1,"name":"909 Tom","category":"909","tags":["punchy"],"values":{"2000":-15,"2002":1,"2005":30,"2007":18,"2009":60,"2013":15,"2015":4,"2016":1,"2017":2,"2018":60,"2019":60}},{"voice":1,"name":"Bongo","category":"Perc","tags":["short","bright"],"values":{"2000":0,"2005":12,"2007":6,"2009":25,"2017":3,"2018":60}},{"voice":1,"name":"Conga","category":"Perc","tags":["short","pitched"],"values":{"2000":-7,"2005":18,"2007":8,"2009":30,"2017":0,"2018":70}},{"voice":1,"name":"Cowbell","category":"Perc","tags":["metallic","pitched"],"values":{"2000":5,"2002":3,"2005":22,"2013":64,"2014":13,"2015":3,"2016":1,"2020":95,"2021":40,"2022":2}},{"voice":1,"name":"Floor Tom","category":"Acoustic","tags":["long","dark"],"values":{"2000":-20,"2002":1,"2005":42,"2007":30,"2009":20,"2013":12,"2015":4,"2016":1,"2017":12,"2018":90,"2019":100,"2020":85}},{"voice":1,"name":"FM Bell Tom","category":"FM","tags":["metallic","pitched","long"],"values":{"2000":-5,"2005":45,"2006":55,"2013":60,"2014":7}},{"voice":1,"name":"Maquina Tom 01 Low","category":"808","tags":["long","boomy","dark"],"values":{"2000":-22,"2005":40,"2006":30,"2007":25,"2009":35}},{"voice":1,"name":"Rack Tom","category":"Acoustic","tags":["punchy"],"values":{"2000":-13,"2002":1,"2005":32,"2007":22,"2009":25,"2013":10,"2015":4,"2016":1,"2017":12,"2018":80,"2019":80}},{"voice":1,"name":"Recipe 808 Cowbell","category":"Perc","tags":["metallic","pitched"],"values":{"2000":11,"2002":3,"2004":0,"2005":35,"2006":3,"2009":0,"2013":63,"2014":18,"2015":3,"2016":1,"2020":92,"2021":70,"2022":2}},{"voice":1,"name":"Siren Drop","category":"FX","tags":["modulated","long"],"values":{"2000":-8,"2005":50,"2007":60,"2009":127,"2024":100,"2026":30,"2030":2}},{"voice":1,"name":"SOS Claves","category":"Perc","tags":["short","pitched","clean"],"values":{"2000":40,"2002":1,"2004":0,"2005":9,"2006":12,"2009":0,"2020":100,"2021":0,"2022":2}},{"voice":1,"name":"SOS Cowbell","category":"Perc","tags":["metallic","pitched"],"values":{"2000":13,"2001":60,"2002":3,"2004":0,"2005":45,"2006":3,"2009":0,"2013":70,"2014":20,"2015":3,"2016":1,"2020":80,"2021":30,"2022":2}},{"voice":1,"name":"SOS FM Shell","category":"FM","tags":["short","dirty"],"values":{"2000":-5,"2002":5,"2003":32,"2004":0,"2005":22,"2006":15,"2009":0,"2013":55,"2014":-38,"2015":0,"2016":0}},{"voice":1,"name":"Wood Block","category":"Perc","tags":["short","bright","pitched"],"values":{"2000":12,"2002":1,"2005":6,"2017":4,"2018":60}},{"voice":2,"name":"808 Snappy","category":"808","tags":["bright","short"],"values":{"3000":-6,"3002":127,"3003":95,"3007":16,"3019":40,"3021":1}},{"voice":2,"name":"808 Snare","category":"808","tags":["short","clean"],"values":{"3000":-6,"3002":110,"3003":70,"3004":0,"3007":14,"3009":20,"3010":10,"3012":50}},{"voice":2,"name":"909 Fat","category":"909","tags":["long","punchy"],"values":{"3000":-5,"3002":115,"3003":80,"3004":1,"3007":20,"3010":10,"3012":55,"3019":105,"3033":80}},{"voice":2,"name":"909 Snare","category":"909","tags":["punchy","bright"],"values":{"3000":-4,"3002":120,"3003":85,"3004":1,"3007":13,"3010":9,"3012":60,"3016":0,"3017":80,"3033":85}},{"voice":2,"name":"Acoustic Snare","category":"Acoustic","tags":["punchy"],"values":{"3000":-8,"3002":100,"3003":75,"3004":1,"3007":18,"3010":8,"3012":40,"3016":11,"3017":100,"3018":100,"3019":110}},{"voice":2,"name":"Brush","category":"Acoustic","tags":["soft","noisy","dark"],"values":{"3002":80,"3003":120,"3006":8,"3007":20,"3019":85,"3030":110}},{"voice":2,"name":"Clap Tight","category":"Clap","tags":["noisy","short"],"values":{"3002":105,"3003":127,"3006":4,"3007":10,"3008":3,"3016":9,"3017":90,"3019":100,"3020":15,"3021":2}},{"voice":2,"name":"Clap","category":"Clap","tags":["noisy"],"values":{"3002":100,"3003":127,"3006":7,"3007":18,"3008":4,"3016":9,"3017":100,"3019":95,"3020":20,"3021":2}},{"voice":2,"name":"Lo-Fi Snare","category":"Lo-Fi","tags":["lo-fi","dirty"],"values":{"3000":-6,"3003":80,"3007":15,"3010":10,"3012":50,"3032":80,"3033":100}},{"voice":2,"name":"Maquina Snare 01 Dry","category":"909","tags":["short","clean","bright"],"values":{"3000":-4,"3002":120,"3003":90,"3004":1,"3006":0,"3007":10,"3009":20,"3010":8,"3012":40,"3016":0,"3017":70,"3033":60}},{"voice":2,"name":"Maquina Snare 02 Room","category":"Acoustic","tags":["long","soft"],"values":{"3000":-6,"3002":127,"3003":100,"3004":0,"3006":0,"3007":45,"3009":7,"3010":15,"3011":20,"3012":25,"3019":72,"3020":40,"3021":1}},{"voice":2,"name":"Maquina Snare 03 Zap","category":"FX","tags":["pitched","bright","noisy"],"values":{"3000":0,"3003":50,"3004":1,"3006":0,"3007":14,"3010":28,"3012":127}},{"voice":2,"name":"Noise Burst","category":"Noise","tags":["noisy","bright","short"],"values":{"3003":127,"3007":15,"3019":60,"3021":1}},{"voice":2,"name":"Noise Tail","category":"Noise","tags":["noisy","long"],"values":{"3002":110,"3003":127,"3007":30,"3009":40,"3019":100}},{"voice":2,"name":"Recipe Clap","category":"Clap","tags":["noisy"],"values":{"3002":127,"3003":127,"3004":4,"3006":6,"3007":22,"3008":4,"3009":6,"3012":0,"3019":70,"3020":100,"3021":2}},{"voice":2,"name":"Recipe Dry Snare","category":"909","tags":["short","punchy"],"values":{"3000":-7,"3002":127,"3003":100,"3004":0,"3006":0,"3007":24,"3009":40,"3010":15,"3011":20,"3012":25,"3019":72,"3020":40,"3021":1}},{"voice":2,"name":"Recipe Robot Zap","category":"FX","tags":["pitched"],"values":{"3000":0,"3003":0,"3004":0,"3006":0,"3007":30,"3009":20,"3010":30,"3011":20,"3012":110}},{"voice":2,"name":"Recipe Room Snare","category":"Acoustic","tags":["long"],"values":{"3000":-7,"3002":127,"3003":100,"3004":0,"3006":0,"3007":50,"3009":7,"3010":15,"3011":20,"3012":25,"3019":72,"3020":40,"3021":1}},{"voice":2,"name":"Rim Click","category":"Rim","tags":["short","clean"],"values":{"3000":12,"3003":10,"3007":3,"3016":4,"3017":90}},{"voice":2,"name":"Rim Shot","category":"Rim","tags":["short","bright"],"values":{"3000":5,"3003":20,"3004":1,"3007":5,"3010":4,"3012":40,"3016":6,"3017":100,"3019":100,"3020":30,"3021":2}},{"voice":2,"name":"SOS Snare","category":"Acoustic","tags":["punchy","clean"],"values":{"3000":-7,"3001":10,"3002":127,"3003":95,"3004":1,"3006":0,"3007":35,"3009":15,"3010":10,"3011":20,"3012":8,"3013":20,"3014":40,"3019":95,"3020":45,"3021":2}},{"voice":2,"name":"Zap Snare","category":"FX","tags":["pitched","bright"],"values":{"3000":0,"3003":50,"3007":16,"3010":30,"3012":127}},{"voice":3,"name":"Acoustic Crash","category":"Acoustic","tags":["bright","metallic"],"values":{"4000":30,"4002":3,"4005":62,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4017":8,"4018":70,"4020":70}},{"voice":3,"name":"Analog Crash","category":"Analog","tags":["bright","metallic"],"values":{"4000":40,"4002":3,"4005":60,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4020":70}},{"voice":3,"name":"Analog Ride","category":"Analog","tags":["metallic"],"values":{"4000":30,"4002":3,"4005":50,"4007":30,"4011":17,"4012":31,"4013":60,"4014":60,"4015":3,"4016":3,"4020":85}},{"voice":3,"name":"China","category":"Acoustic","tags":["dirty","metallic"],"values":{"4000":40,"4002":3,"4005":50,"4007":30,"4011":47,"4012":23,"4013":110,"4014":90,"4015":3,"4016":3,"4020":95,"4021":40,"4022":5,"4034":110}},{"voice":3,"name":"Gong","category":"Metallic","tags":["dark","long","metallic"],"values":{"4000":-5,"4002":0,"4005":65,"4007":30,"4011":2,"4012":9,"4013":80,"4014":60,"4015":0,"4016":0,"4020":90,"4022":0}},{"voice":3,"name":"Lo-Fi Crash","category":"Lo-Fi","tags":["lo-fi","metallic"],"values":{"4000":40,"4002":3,"4005":55,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4020":70,"4033":70}},{"voice":3,"name":"Maquina Cymbal 01 Ride","category":"Metallic","tags":["metallic","long","dark"],"values":{"4000":30,"4002":3,"4004":0,"4005":55,"4007":8,"4011":17,"4012":31,"4013":60,"4014":60,"4015":3,"4016":3,"4020":110,"4021":80,"4022":2}},{"voice":3,"name":"Recipe Bell","category":"FX","tags":["long","metallic","pitched"],"values":{"4000":20,"4002":0,"4004":0,"4005":70,"4007":10,"4011":27,"4012":41,"4013":70,"4014":40,"4015":0,"4016":0,"4020":95,"4021":60,"4022":2,"4033":90}},{"voice":3,"name":"Recipe Ride","category":"Metallic","tags":["long","metallic","modulated"],"values":{"4000":50,"4002":3,"4004":0,"4005":80,"4007":5,"4011":40,"4012":58,"4013":120,"4014":120,"4015":3,"4016":3,"4020":115,"4021":100,"4022":2,"4024":12,"4026":20,"4027":0,"4030":21,"4031":90}},{"voice":3,"name":"Reverse Swell","category":"FX","tags":["modulated","metallic"],"values":{"4000":40,"4002":3,"4004":90,"4005":40,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4020":60,"4024":70,"4026":30,"4030":21}},{"voice":3,"name":"Ride Bell","category":"Metallic","tags":["metallic","pitched"],"values":{"4000":24,"4002":3,"4005":40,"4007":30,"4011":31,"4012":17,"4013":50,"4014":30,"4015":0,"4016":0,"4020":100,"4021":30,"4022":2}},{"voice":3,"name":"Sizzle Crash","category":"Noise","tags":["bright","noisy","metallic"],"values":{"4000":40,"4002":3,"4005":60,"4007":30,"4011":10,"4012":23,"4013":100,"4014":40,"4015":3,"4016":4,"4020":75}},{"voice":3,"name":"SOS 808 Cymbal","category":"Analog","tags":["long","metallic"],"values":{"4000":12,"4002":3,"4004":0,"4005":85,"4007":8,"4011":19,"4012":6,"4013":110,"4014":110,"4015":3,"4016":3,"4020":110,"4021":30,"4022":2,"4031":95}},{"voice":3,"name":"Splash","category":"Acoustic","tags":["short","bright","metallic"],"values":{"4000":40,"4002":3,"4005":30,"4007":30,"4011":17,"4012":31,"4013":100,"4014":100,"4015":3,"4016":3,"4020":80}},{"voice":4,"name":"Acoustic Hat","category":"Acoustic","tags":["bright"],"values":{"5000":67,"5002":4,"5005":6,"5010":50,"5012":80,"5013":0,"5014":3,"5016":8,"5017":80,"5019":100}},{"voice":4,"name":"Analog Bright","category":"Analog","tags":["bright","short"],"values":{"5000":30,"5002":3,"5005":4,"5010":40,"5011":55,"5014":3,"5015":3,"5019":110,"5020":20}},{"voice":4,"name":"Analog Hat","category":"Analog","tags":["short","metallic"],"values":{"5000":30,"5002":3,"5005":5,"5010":40,"5011":55,"5014":3,"5015":3,"5019":100}},{"voice":4,"name":"Hat Sweep","category":"FX","tags":["modulated"],"values":{"5000":67,"5002":4,"5005":10,"5012":0,"5013":0,"5019":90,"5020":50,"5021":3,"5023":60,"5025":50,"5027":1,"5029":20}},{"voice":4,"name":"Lo-Fi Hat","category":"Lo-Fi","tags":["lo-fi","short"],"values":{"5000":30,"5002":3,"5005":5,"5010":40,"5011":55,"5014":3,"5015":3,"5019":100,"5032":70}},{"voice":4,"name":"Maquina Hat 01 Closed","category":"Metallic","tags":["short","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":6,"5006":4,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":125,"5020":10,"5021":1}},{"voice":4,"name":"Maquina Hat 02 Open","category":"Metallic","tags":["long","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":40,"5006":6,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":115,"5020":10,"5021":1}},{"voice":4,"name":"Metallic Hat","category":"Metallic","tags":["metallic"],"values":{"5000":33,"5002":3,"5005":6,"5010":45,"5011":26,"5014":3,"5015":3,"5019":110,"5020":50,"5021":2}},{"voice":4,"name":"Metallic Tick","category":"Metallic","tags":["short","metallic"],"values":{"5000":38,"5002":3,"5005":2,"5010":50,"5014":3,"5019":105}},{"voice":4,"name":"Noise Hat","category":"Noise","tags":["noisy","bright"],"values":{"5000":67,"5002":4,"5005":4,"5012":0,"5013":0,"5019":105}},{"voice":4,"name":"Pedal Hat","category":"Acoustic","tags":["dark","soft","short"],"values":{"5000":55,"5002":4,"5005":4,"5010":45,"5012":60,"5013":0,"5014":3,"5019":110,"5021":0}},{"voice":4,"name":"Recipe Closed Hat","category":"Metallic","tags":["short","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":8,"5006":5,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":120,"5020":10,"5021":1}},{"voice":4,"name":"Recipe Noise Hat","category":"Noise","tags":["short","noisy"],"values":{"5000":67,"5002":4,"5004":0,"5005":10,"5006":5,"5012":0,"5013":0,"5019":120,"5020":10,"5021":1}},{"voice":4,"name":"Recipe Open Hat","category":"Metallic","tags":["long","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":40,"5006":6,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":120,"5020":10,"5021":1}},{"voice":4,"name":"Shaker","category":"Noise","tags":["soft","noisy"],"values":{"5000":60,"5002":4,"5004":10,"5005":8,"5012":0,"5013":0,"5019":105,"5021":2}},{"voice":4,"name":"SOS 808 Hat","category":"Analog","tags":["short","metallic"],"values":{"5000":12,"5002":3,"5004":0,"5005":10,"5006":5,"5010":19,"5011":6,"5012":110,"5013":110,"5014":3,"5015":3,"5019":118,"5020":15,"5021":1}}]'), Xl = {
  presets: Gl
}, Es = Xl.presets;
function wn(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of Es) {
    if (i.voice !== e) continue;
    const o = t.get(i.category) ?? [];
    o.push(i), t.set(i.category, o);
  }
  return [...t];
}
function Jl(e, t) {
  const i = { ...e, [be.voice]: t.voice };
  for (const o of ht[t.voice].params) i[o.id] = t.values[o.id] ?? o.default;
  return i;
}
const Yl = { class: "device" }, Zl = { class: "titlebar" }, Ql = { class: "lbl" }, ec = {
  key: 0,
  selected: ""
}, tc = ["label"], ic = ["value", "selected"], oc = {
  class: "voicedots",
  "aria-hidden": "true"
}, nc = ["disabled", "title"], sc = ["disabled", "title"], ac = { class: "editor lxr" }, rc = { class: "sec" }, lc = { class: "voices" }, cc = ["aria-pressed", "onPointerenter", "onPointerleave", "onClick"], uc = { class: "engname" }, fc = ["aria-label"], dc = { class: "row spread globals" }, mc = { class: "visual" }, pc = ["value"], hc = { class: "sec panel" }, gc = { class: "rowtitle" }, vc = { class: "cards" }, yc = { class: "controls" }, bc = {
  key: 0,
  class: "divider",
  "aria-hidden": "true"
}, xc = /* @__PURE__ */ Ti({
  __name: "LxrEditor",
  setup(e) {
    const t = ot(Qt), i = se(() => t.values[be.voice]), o = se(() => ht[i.value]), n = se(() => Ul(o.value)), s = se(() => wn(i.value)), a = se(() => Es.some((u) => u.voice === i.value && u.name === t.presetName.value));
    function r(u) {
      const [m, p] = u.target.value.split(":").map(Number), b = wn(m).flatMap(([, S]) => S)[p];
      b && t.applyValues(Jl(t.values, b), b.name);
    }
    function l() {
      const u = Oo(), m = { ...t.values };
      for (const p of o.value.params) m[p.id] = u[p.id];
      t.applyValues(m, "Init");
    }
    function d(u) {
      if (!(u.metaKey || u.ctrlKey) || u.altKey) return;
      const m = u.key.toLowerCase(), p = m === "z" ? u.shiftKey ? "redo" : "undo" : m === "y" && u.ctrlKey && !u.metaKey ? "redo" : null;
      if (!p) return;
      const b = u.target;
      b && (b.tagName === "INPUT" || b.tagName === "TEXTAREA" || b.isContentEditable) || (u.preventDefault(), t.requestHistory(p));
    }
    return (u, m) => (N(), K("div", {
      class: "scroller",
      onKeydown: d
    }, [
      H("div", Yl, [
        H("div", Zl, [
          m[9] || (m[9] = H("span", {
            class: "onoff",
            "aria-hidden": "true"
          }, null, -1)),
          m[10] || (m[10] = H("h1", null, "LXR Drums", -1)),
          H("span", Ql, re(o.value.name) + " · LXR-02 drum voice", 1),
          m[11] || (m[11] = H("span", { class: "sp" }, null, -1)),
          H("select", {
            "aria-label": "Preset",
            onChange: r
          }, [
            a.value ? Bi("", !0) : (N(), K("option", ec, re(R(t).presetName.value), 1)),
            (N(!0), K(ie, null, Qe(s.value, ([p, b]) => (N(), K("optgroup", {
              key: p,
              label: p
            }, [
              (N(!0), K(ie, null, Qe(b, (S) => (N(), K("option", {
                key: S.name,
                value: `${i.value}:${s.value.flatMap(([, T]) => T).indexOf(S)}`,
                selected: a.value && S.name === R(t).presetName.value
              }, re(S.name), 9, ic))), 128))
            ], 8, tc))), 128))
          ], 32),
          H("span", oc, [
            H("i", {
              class: Xt({ on: R(t).activity.value > 0 })
            }, null, 2)
          ]),
          R(t).history.value ? (N(), K(ie, { key: 0 }, [
            H("button", {
              class: "pill",
              disabled: !R(t).history.value.canUndo,
              "aria-label": "Undo",
              title: R(t).history.value.undoLabel ? `Undo ${R(t).history.value.undoLabel}` : "Undo",
              onClick: m[0] || (m[0] = (p) => R(t).requestHistory("undo"))
            }, "↶", 8, nc),
            H("button", {
              class: "pill",
              disabled: !R(t).history.value.canRedo,
              "aria-label": "Redo",
              title: R(t).history.value.redoLabel ? `Redo ${R(t).history.value.redoLabel}` : "Redo",
              onClick: m[1] || (m[1] = (p) => R(t).requestHistory("redo"))
            }, "↷", 8, sc)
          ], 64)) : Bi("", !0),
          H("button", {
            class: "pill",
            title: "Reset this voice to the Initkit",
            onClick: l
          }, "Init")
        ]),
        H("div", ac, [
          H("section", rc, [
            H("h2", null, [
              m[12] || (m[12] = H("span", null, "Voice", -1)),
              H("span", null, re(i.value + 1) + " / " + re(R(ht).length), 1)
            ]),
            H("div", lc, [
              (N(!0), K(ie, null, Qe(R(ht), (p) => (N(), K("button", {
                key: p.id,
                class: "eb",
                "aria-pressed": p.index === i.value,
                onPointerenter: (b) => R(t).setHover({ kind: "algorithm", voice: p.index }),
                onPointerleave: (b) => R(t).setHover({ kind: "algorithm", voice: p.index }, !0),
                onClick: (b) => R(t).set(R(be).voice, p.index)
              }, re(p.name), 41, cc))), 128))
            ]),
            H("div", uc, [
              H("b", null, re(o.value.name), 1),
              H("span", {
                class: "infoicon",
                tabindex: "0",
                role: "img",
                "aria-label": `How the ${o.value.name} voice works`,
                onPointerenter: m[2] || (m[2] = (p) => R(t).setHover({ kind: "algorithm", voice: i.value })),
                onPointerleave: m[3] || (m[3] = (p) => R(t).setHover({ kind: "algorithm", voice: i.value }, !0)),
                onFocus: m[4] || (m[4] = (p) => R(t).setHover({ kind: "algorithm", voice: i.value })),
                onBlur: m[5] || (m[5] = (p) => R(t).setHover({ kind: "algorithm", voice: i.value }, !0))
              }, "i", 40, fc)
            ]),
            H("div", dc, [
              fe(vn, {
                id: R(be).keyTrack
              }, null, 8, ["id"]),
              fe(_n, {
                id: R(be).gain
              }, null, 8, ["id"]),
              H("div", {
                class: "ctl",
                onPointerenter: m[7] || (m[7] = (p) => R(t).setHover({ kind: "param", id: R(be).tempo, name: "Tempo" })),
                onPointerleave: m[8] || (m[8] = (p) => R(t).setHover({ kind: "param", id: R(be).tempo, name: "Tempo" }, !0))
              }, [
                H("div", mc, [
                  H("input", {
                    class: "num",
                    type: "number",
                    min: "20",
                    max: "300",
                    step: "1",
                    value: R(t).values[R(be).tempo],
                    "aria-label": "Tempo",
                    onChange: m[6] || (m[6] = (p) => R(t).set(R(be).tempo, Number(p.target.value)))
                  }, null, 40, pc)
                ]),
                m[13] || (m[13] = H("div", { class: "kname" }, "Tempo", -1))
              ], 32)
            ]),
            fe(Dl, {
              placeholder: `Hover a control for what it does on the ${o.value.name}, or the i for how the voice works.`
            }, null, 8, ["placeholder"])
          ]),
          H("section", hc, [
            (N(!0), K(ie, null, Qe(n.value, (p) => (N(), K("div", {
              key: p.title,
              class: "panelrow"
            }, [
              H("div", gc, re(p.title), 1),
              H("div", vc, [
                (N(!0), K(ie, null, Qe(p.sections, (b) => (N(), K("div", {
                  key: b.key,
                  class: "card",
                  style: Gt({ flexGrow: b.units, minWidth: `${b.units + 20}px` })
                }, [
                  H("h3", null, re(b.title), 1),
                  H("div", yc, [
                    (N(!0), K(ie, null, Qe(b.controls, (S) => (N(), K(ie, {
                      key: S.param.id
                    }, [
                      S.breakBefore ? (N(), K("span", bc)) : Bi("", !0),
                      S.param.kind === "int" ? (N(), ao(_n, {
                        key: 1,
                        id: S.param.id,
                        name: S.label
                      }, null, 8, ["id", "name"])) : (N(), ao(vn, {
                        key: 2,
                        id: S.param.id,
                        name: S.label,
                        width: R(Ds)(S)
                      }, null, 8, ["id", "name", "width"]))
                    ], 64))), 128))
                  ])
                ], 4))), 128))
              ])
            ]))), 128))
          ])
        ])
      ])
    ], 32));
  }
});
class kn extends HTMLElement {
  constructor() {
    super();
    Ri(this, "app");
    Ri(this, "store", wl({
      parameters: (i, o) => this.dispatchEvent(new CustomEvent("parameters-change", {
        detail: { changes: i, gesture: o },
        bubbles: !0,
        composed: !0
      })),
      history: (i) => this.dispatchEvent(new CustomEvent("history-request", {
        detail: { action: i },
        bubbles: !0,
        composed: !0
      })),
      preset: (i) => this.dispatchEvent(new CustomEvent("preset-change", {
        detail: { state: i, values: this.store.getParameterValues() },
        bubbles: !0,
        composed: !0
      }))
    }));
    this.attachShadow({ mode: "open" });
  }
  connectedCallback() {
    if (this.app) return;
    const i = document.createElement("style");
    i.textContent = gl;
    const o = document.createElement("div");
    this.shadowRoot.replaceChildren(i, o);
    const n = this.store;
    this.app = ml({ render: () => Hr(xc) }), this.app.provide(Qt, n), this.app.mount(o);
  }
  disconnectedCallback() {
    queueMicrotask(() => {
      var i;
      this.isConnected || ((i = this.app) == null || i.unmount(), this.app = void 0);
    });
  }
  getState() {
    return this.store.getState();
  }
  getParameterValues() {
    return this.store.getParameterValues();
  }
  /** Silent hydration. Accepts a LxrState, a value map, or JSON text. Throws on bad input without mutating. */
  loadState(i) {
    this.store.loadState(i);
  }
  /** Silent value updates; unknown ids and non-finite values are ignored. */
  setParameters(i) {
    this.store.setParameters(i);
  }
  /** A host history's availability: shows undo/redo buttons in the title bar; null hides them. */
  set historyState(i) {
    this.store.history.value = i ? { ...i } : null;
  }
  get historyState() {
    return this.store.history.value;
  }
  /** 1 while the drum sounds, shown in the title bar. */
  set voiceActivity(i) {
    this.store.activity.value = i;
  }
  get voiceActivity() {
    return this.store.activity.value;
  }
}
function kc() {
  const e = customElements.get("lxr-editor");
  return e || (customElements.define("lxr-editor", kn), kn);
}
export {
  kn as LxrEditorElement,
  kc as registerLxrEditor
};
