var Ki = Object.defineProperty;
var Ui = (e, a, t) => a in e ? Ki(e, a, { enumerable: !0, configurable: !0, writable: !0, value: t }) : e[a] = t;
var Kt = (e, a, t) => Ui(e, typeof a != "symbol" ? a + "" : a, t);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Sl(e) {
  const a = /* @__PURE__ */ Object.create(null);
  for (const t of e.split(",")) a[t] = 1;
  return (t) => t in a;
}
const ae = {}, ha = [], Ke = () => {
}, Fn = () => !1, Ft = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Ot = (e) => e.startsWith("onUpdate:"), ue = Object.assign, wl = (e, a) => {
  const t = e.indexOf(a);
  t > -1 && e.splice(t, 1);
}, Gi = Object.prototype.hasOwnProperty, K = (e, a) => Gi.call(e, a), R = Array.isArray, ua = (e) => Fa(e) === "[object Map]", vt = (e) => Fa(e) === "[object Set]", Gl = (e) => Fa(e) === "[object Date]", N = (e) => typeof e == "function", ne = (e) => typeof e == "string", Ue = (e) => typeof e == "symbol", J = (e) => e !== null && typeof e == "object", On = (e) => (J(e) || N(e)) && N(e.then) && N(e.catch), Tn = Object.prototype.toString, Fa = (e) => Tn.call(e), zi = (e) => Fa(e).slice(8, -1), Dn = (e) => Fa(e) === "[object Object]", Cl = (e) => ne(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Ha = /* @__PURE__ */ Sl(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), qi = 1e4, Tt = (e) => {
  let a = /* @__PURE__ */ Object.create(null), t = 0;
  return ((l) => {
    const n = a[l];
    return n !== void 0 ? n : (++t > qi && (a = /* @__PURE__ */ Object.create(null), t = 1), a[l] = e(l));
  });
}, Ji = /-\w/g, Oe = /* @__PURE__ */ Tt((e) => e.replace(Ji, (a) => a.slice(1).toUpperCase())), Yi = /\B([A-Z])/g, ya = /* @__PURE__ */ Tt(
  (e) => e.replace(Yi, "-$1").toLowerCase()
), kn = /* @__PURE__ */ Tt((e) => e.charAt(0).toUpperCase() + e.slice(1)), Ut = /* @__PURE__ */ Tt((e) => e ? `on${kn(e)}` : ""), je = (e, a) => !Object.is(e, a), Gt = (e, ...a) => {
  for (let t = 0; t < e.length; t++)
    e[t](...a);
}, Rn = (e, a, t, l = !1) => {
  Object.defineProperty(e, a, {
    configurable: !0,
    enumerable: !1,
    writable: l,
    value: t
  });
}, Xi = (e) => {
  const a = parseFloat(e);
  return isNaN(a) ? e : a;
};
let zl;
const Dt = () => zl || (zl = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function kt(e) {
  if (R(e)) {
    const a = {};
    for (let t = 0; t < e.length; t++) {
      const l = e[t], n = ne(l) ? as(l) : kt(l);
      if (n)
        for (const i in n)
          a[i] = n[i];
    }
    return a;
  } else if (ne(e) || J(e))
    return e;
}
const Qi = /;(?![^(]*\))/g, Zi = /:([^]+)/, es = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function as(e) {
  const a = {};
  return e.replace(es, (t) => t.startsWith("/*") ? "" : t).split(Qi).forEach((t) => {
    if (t) {
      const l = t.split(Zi);
      l.length > 1 && (a[l[0].trim()] = l[1].trim());
    }
  }), a;
}
function va(e) {
  let a = "";
  if (ne(e))
    a = e;
  else if (R(e))
    for (let t = 0; t < e.length; t++) {
      const l = va(e[t]);
      l && (a += l + " ");
    }
  else if (J(e))
    for (const t in e)
      e[t] && (a += t + " ");
  return a.trim();
}
const ts = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", ls = /* @__PURE__ */ Sl(ts);
function Ln(e) {
  return !!e || e === "";
}
function ns(e, a, t) {
  if (e.length !== a.length) return !1;
  let l = !0;
  for (let n = 0; l && n < e.length; n++)
    l = Rt(e[n], a[n], t);
  return l;
}
function ql(e, a, t) {
  if (e.size !== a.size) return !1;
  const l = Array.from(a), n = new Uint8Array(l.length);
  for (const i of e) {
    let s = -1;
    for (let u = 0; u < l.length; u++)
      if (!n[u] && Rt(i, l[u], t)) {
        s = u;
        break;
      }
    if (s < 0) return !1;
    n[s] = 1;
  }
  return !0;
}
function is(e, a, t) {
  let l = ua(e), n = ua(a);
  if (l || n || (l = vt(e), n = vt(a), l || n))
    return l && n ? ql(e, a, t) : !1;
  const i = Object.keys(e).length, s = Object.keys(a).length;
  if (i !== s)
    return !1;
  for (const u in e) {
    const r = K(e, u), d = K(a, u);
    if (r && !d || !r && d || !Rt(e[u], a[u], t))
      return !1;
  }
  return Yl(e) === Yl(a);
}
function Jl(e, a, t, l) {
  t || (t = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [n, i] = t;
  if (n.has(e) || i.has(a))
    return n.get(e) === a && i.get(a) === e;
  n.set(e, a), i.set(a, e);
  const s = l(e, a, t);
  return n.delete(e), i.delete(a), s;
}
function Rt(e, a, t) {
  if (e === a) return !0;
  let l = Gl(e), n = Gl(a);
  return l || n ? l && n ? e.getTime() === a.getTime() : !1 : (l = Ue(e), n = Ue(a), l || n ? e === a : (l = R(e), n = R(a), l || n ? l && n ? Jl(e, a, t, ns) : !1 : (l = J(e), n = J(a), l || n ? !l || !n ? !1 : Jl(e, a, t, is) : String(e) === String(a))));
}
function Yl(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Fa(e) : String(e);
}
const In = (e) => !!(e && e.__v_isRef === !0), z = (e) => ne(e) ? e : e == null ? "" : R(e) || J(e) && (e.toString === Tn || !N(e.toString)) ? In(e) ? z(e.value) : JSON.stringify(e, $n, 2) : String(e), $n = (e, a) => In(a) ? $n(e, a.value) : ua(a) ? {
  [`Map(${a.size})`]: [...a.entries()].reduce(
    (t, [l, n], i) => (t[zt(l, i) + " =>"] = n, t),
    {}
  )
} : vt(a) ? {
  [`Set(${a.size})`]: [...a.values()].map((t) => zt(t))
} : Ue(a) ? zt(a) : J(a) && !R(a) && !Dn(a) ? String(a) : a, zt = (e, a = "") => {
  var t;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Ue(e) ? `Symbol(${(t = e.description) != null ? t : a})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let fe;
class ss {
  // TODO isolatedDeclarations "__v_skip"
  constructor(a = !1) {
    this.detached = a, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !a && fe && (fe.active ? (this.parent = fe, this.index = (fe.scopes || (fe.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let a, t;
      if (this.scopes) {
        const l = this.scopes.slice();
        for (a = 0, t = l.length; a < t; a++)
          l[a].pause();
      }
      for (a = 0, t = this.effects.length; a < t; a++)
        this.effects[a].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let a, t;
      if (this.scopes) {
        const n = this.scopes.slice();
        for (a = 0, t = n.length; a < t; a++)
          n[a].resume();
      }
      const l = this.effects.slice();
      for (a = 0, t = l.length; a < t; a++)
        l[a].resume();
    }
  }
  run(a) {
    if (this._active) {
      const t = fe;
      try {
        return fe = this, a();
      } finally {
        fe = t;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = fe, fe = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (fe === this)
        fe = this.prevScope;
      else {
        let a = fe;
        for (; a; ) {
          if (a.prevScope === this) {
            a.prevScope = this.prevScope;
            break;
          }
          a = a.prevScope;
        }
      }
      this.prevScope = void 0;
    }
  }
  stop(a) {
    if (this._active) {
      this._active = !1;
      let t, l;
      for (t = 0, l = this.effects.length; t < l; t++)
        this.effects[t].stop();
      for (this.effects.length = 0, t = 0, l = this.cleanups.length; t < l; t++)
        this.cleanups[t]();
      if (this.cleanups.length = 0, this.scopes) {
        const n = this.scopes.slice();
        for (t = 0, l = n.length; t < l; t++)
          n[t].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !a) {
        const n = this.parent.scopes.pop();
        n && n !== this && (this.parent.scopes[this.index] = n, n.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function us() {
  return fe;
}
let ee;
const qt = /* @__PURE__ */ new WeakSet();
class Bn {
  constructor(a) {
    this.fn = a, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, fe && (fe.active ? fe.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, qt.has(this) && (qt.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Hn(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Xl(this), jn(this);
    const a = ee, t = Te;
    ee = this, Te = !0;
    try {
      return this.fn();
    } finally {
      Wn(this), ee = a, Te = t, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let a = this.deps; a; a = a.nextDep)
        Pl(a);
      this.deps = this.depsTail = void 0, Xl(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? qt.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    dl(this) && this.run();
  }
  get dirty() {
    return dl(this);
  }
}
let Nn = 0, ja, Wa;
function Hn(e, a = !1) {
  if (e.flags |= 8, a) {
    e.next = Wa, Wa = e;
    return;
  }
  e.next = ja, ja = e;
}
function Al() {
  Nn++;
}
function Ml() {
  if (--Nn > 0)
    return;
  if (Wa) {
    let a = Wa;
    for (Wa = void 0; a; ) {
      const t = a.next;
      a.next = void 0, a.flags &= -9, a = t;
    }
  }
  let e;
  for (; ja; ) {
    let a = ja;
    for (ja = void 0; a; ) {
      const t = a.next;
      if (a.next = void 0, a.flags &= -9, a.flags & 1)
        try {
          a.trigger();
        } catch (l) {
          e || (e = l);
        }
      a = t;
    }
  }
  if (e) throw e;
}
function jn(e) {
  for (let a = e.deps; a; a = a.nextDep)
    a.version = -1, a.prevActiveLink = a.dep.activeLink, a.dep.activeLink = a;
}
function Wn(e) {
  let a, t = e.depsTail, l = t;
  for (; l; ) {
    const n = l.prevDep;
    l.version === -1 ? (l === t && (t = n), Pl(l), rs(l)) : a = l, l.dep.activeLink = l.prevActiveLink, l.prevActiveLink = void 0, l = n;
  }
  e.deps = a, e.depsTail = t;
}
function dl(e) {
  for (let a = e.deps; a; a = a.nextDep)
    if (a.dep.version !== a.version || a.dep.computed && (Kn(a.dep.computed) || a.dep.version !== a.version))
      return !0;
  return !!e._dirty;
}
function Kn(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Ya) || (e.globalVersion = Ya, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !dl(e))))
    return;
  e.flags |= 2;
  const a = e.dep, t = ee, l = Te;
  ee = e, Te = !0;
  try {
    jn(e);
    const n = e.fn(e._value);
    (a.version === 0 || je(n, e._value)) && (e.flags |= 128, e._value = n, a.version++);
  } catch (n) {
    throw a.version++, n;
  } finally {
    ee = t, Te = l, Wn(e), e.flags &= -3;
  }
}
function Pl(e, a = !1) {
  const { dep: t, prevSub: l, nextSub: n } = e;
  if (l && (l.nextSub = n, e.prevSub = void 0), n && (n.prevSub = l, e.nextSub = void 0), t.subs === e && (t.subs = l, !l && t.computed)) {
    t.computed.flags &= -5;
    for (let i = t.computed.deps; i; i = i.nextDep)
      Pl(i, !0);
  }
  !a && !--t.sc && t.map && t.map.delete(t.key);
}
function rs(e) {
  const { prevDep: a, nextDep: t } = e;
  a && (a.nextDep = t, e.prevDep = void 0), t && (t.prevDep = a, e.nextDep = void 0);
}
let Te = !0;
const Un = [];
function Ge() {
  Un.push(Te), Te = !1;
}
function ze() {
  const e = Un.pop();
  Te = e === void 0 ? !0 : e;
}
function Xl(e) {
  const { cleanup: a } = e;
  if (e.cleanup = void 0, a) {
    const t = ee;
    ee = void 0;
    try {
      a();
    } finally {
      ee = t;
    }
  }
}
let Ya = 0;
class os {
  constructor(a, t) {
    this.sub = a, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class El {
  // TODO isolatedDeclarations "__v_skip"
  constructor(a) {
    this.computed = a, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(a) {
    if (!ee || !Te || ee === this.computed)
      return;
    let t = this.activeLink;
    if (t === void 0 || t.sub !== ee)
      t = this.activeLink = new os(ee, this), ee.deps ? (t.prevDep = ee.depsTail, ee.depsTail.nextDep = t, ee.depsTail = t) : ee.deps = ee.depsTail = t, Gn(t);
    else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
      const l = t.nextDep;
      l.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = l), t.prevDep = ee.depsTail, t.nextDep = void 0, ee.depsTail.nextDep = t, ee.depsTail = t, ee.deps === t && (ee.deps = l);
    }
    return t;
  }
  trigger(a) {
    this.version++, Ya++, this.notify(a);
  }
  notify(a) {
    Al();
    try {
      for (let t = this.subs; t; t = t.prevSub)
        t.sub.notify() && t.sub.dep.notify();
    } finally {
      Ml();
    }
  }
}
function Gn(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const a = e.dep.computed;
    if (a && !e.dep.subs) {
      a.flags |= 20;
      for (let l = a.deps; l; l = l.nextDep)
        Gn(l);
    }
    const t = e.dep.subs;
    t !== e && (e.prevSub = t, t && (t.nextSub = e)), e.dep.subs = e;
  }
}
const cl = /* @__PURE__ */ new WeakMap(), xa = /* @__PURE__ */ Symbol(
  ""
), ml = /* @__PURE__ */ Symbol(
  ""
), Xa = /* @__PURE__ */ Symbol(
  ""
);
function me(e, a, t) {
  if (Te && ee) {
    let l = cl.get(e);
    l || cl.set(e, l = /* @__PURE__ */ new Map());
    let n = l.get(t);
    n || (l.set(t, n = new El()), n.map = l, n.key = t), n.track();
  }
}
function ea(e, a, t, l, n, i) {
  const s = cl.get(e);
  if (!s) {
    Ya++;
    return;
  }
  const u = (r) => {
    r && r.trigger();
  };
  if (Al(), a === "clear")
    s.forEach(u);
  else {
    const r = R(e), d = r && Cl(t);
    if (r && t === "length") {
      const f = Number(l);
      s.forEach((m, V) => {
        (V === "length" || V === Xa || !Ue(V) && V >= f) && u(m);
      });
    } else
      switch ((t !== void 0 || s.has(void 0)) && u(s.get(t)), d && u(s.get(Xa)), a) {
        case "add":
          r ? d && u(s.get("length")) : (u(s.get(xa)), ua(e) && u(s.get(ml)));
          break;
        case "delete":
          r || (u(s.get(xa)), ua(e) && u(s.get(ml)));
          break;
        case "set":
          ua(e) && u(s.get(xa));
          break;
      }
  }
  Ml();
}
function wa(e) {
  const a = /* @__PURE__ */ G(e);
  return a === e || (me(a, "iterate", Xa), /* @__PURE__ */ Ce(e)) ? a : /* @__PURE__ */ qe(e) ? /* @__PURE__ */ ra(e) ? a.map((t) => oa(Me(t))) : a.map(oa) : a.map(Me);
}
function Lt(e) {
  return me(e = /* @__PURE__ */ G(e), "iterate", Xa), e;
}
function $e(e, a) {
  return /* @__PURE__ */ qe(e) ? oa(/* @__PURE__ */ ra(e) ? Me(a) : a) : Me(a);
}
const fs = {
  __proto__: null,
  [Symbol.iterator]() {
    return Jt(this, Symbol.iterator, (e) => $e(this, e));
  },
  concat(...e) {
    return wa(this).concat(
      ...e.map((a) => R(a) ? wa(a) : a)
    );
  },
  entries() {
    return Jt(this, "entries", (e) => (e[1] = $e(this, e[1]), e));
  },
  every(e, a) {
    return Xe(this, "every", e, a, void 0, arguments);
  },
  filter(e, a) {
    return Xe(
      this,
      "filter",
      e,
      a,
      (t) => t.map((l) => $e(this, l)),
      arguments
    );
  },
  find(e, a) {
    return Xe(
      this,
      "find",
      e,
      a,
      (t) => $e(this, t),
      arguments
    );
  },
  findIndex(e, a) {
    return Xe(this, "findIndex", e, a, void 0, arguments);
  },
  findLast(e, a) {
    return Xe(
      this,
      "findLast",
      e,
      a,
      (t) => $e(this, t),
      arguments
    );
  },
  findLastIndex(e, a) {
    return Xe(this, "findLastIndex", e, a, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, a) {
    return Xe(this, "forEach", e, a, void 0, arguments);
  },
  includes(...e) {
    return Yt(this, "includes", e);
  },
  indexOf(...e) {
    return Yt(this, "indexOf", e);
  },
  join(e) {
    return wa(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Yt(this, "lastIndexOf", e);
  },
  map(e, a) {
    return Xe(this, "map", e, a, void 0, arguments);
  },
  pop() {
    return Da(this, "pop");
  },
  push(...e) {
    return Da(this, "push", e);
  },
  reduce(e, ...a) {
    return Zl(this, "reduce", e, a);
  },
  reduceRight(e, ...a) {
    return Zl(this, "reduceRight", e, a);
  },
  shift() {
    return Da(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, a) {
    return Xe(this, "some", e, a, void 0, arguments);
  },
  splice(...e) {
    return Da(this, "splice", e);
  },
  toReversed() {
    return wa(this).toReversed();
  },
  toSorted(e) {
    return wa(this).toSorted(e);
  },
  toSpliced(...e) {
    return wa(this).toSpliced(...e);
  },
  unshift(...e) {
    return Da(this, "unshift", e);
  },
  values() {
    return Jt(this, "values", (e) => $e(this, e));
  }
};
function Jt(e, a, t) {
  const l = Lt(e), n = l[a], i = n.call(l);
  if (l !== e && !/* @__PURE__ */ Ce(e)) {
    if (i[Symbol.toStringTag] === "Array Iterator") {
      const s = Object.create(Object.getPrototypeOf(i));
      return s.next = () => Ql(i.next(), t), n !== zn[a] && Object.defineProperties(s, {
        return: {
          get() {
            const u = i.return;
            return typeof u == "function" ? u.bind(i) : u;
          }
        },
        throw: {
          get() {
            const u = i.throw;
            return typeof u == "function" ? u.bind(i) : u;
          }
        }
      }), s;
    }
    i._next = i.next, i.next = () => Ql(i._next(), t);
  }
  return i;
}
function Ql(e, a) {
  return e.done || (e.value = a(e.value)), e;
}
const zn = Array.prototype;
function Xe(e, a, t, l, n, i) {
  const s = Lt(e), u = s !== e && !/* @__PURE__ */ Ce(e), r = s[a];
  if (r !== zn[a]) {
    const m = r.apply(e, i);
    return u ? Me(m) : m;
  }
  let d = t;
  s !== e && (u ? d = function(m, V) {
    return t.call(this, $e(e, m), V, e);
  } : t.length > 2 && (d = function(m, V) {
    return t.call(this, m, V, e);
  }));
  const f = r.call(s, d, l);
  return u && n ? n(f) : f;
}
function Zl(e, a, t, l) {
  const n = Lt(e), i = n !== e && !/* @__PURE__ */ Ce(e);
  let s = t, u = !1;
  n !== e && (i ? (u = l.length === 0, s = function(d, f, m) {
    return u && (u = !1, d = $e(e, d)), t.call(this, d, $e(e, f), m, e);
  }) : t.length > 3 && (s = function(d, f, m) {
    return t.call(this, d, f, m, e);
  }));
  const r = n[a](s, ...l);
  return u ? $e(e, r) : r;
}
function Yt(e, a, t) {
  const l = /* @__PURE__ */ G(e);
  me(l, "iterate", Xa);
  const n = l[a](...t);
  return (n === -1 || n === !1) && /* @__PURE__ */ Tl(t[0]) ? (t[0] = /* @__PURE__ */ G(t[0]), l[a](...t)) : n;
}
function Da(e, a, t = []) {
  Ge(), Al();
  const l = (/* @__PURE__ */ G(e))[a].apply(e, t);
  return Ml(), ze(), l;
}
const ds = /* @__PURE__ */ Sl("__proto__,__v_isRef,__isVue"), qn = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Ue)
);
function cs(e) {
  Ue(e) || (e = String(e));
  const a = /* @__PURE__ */ G(this);
  return me(a, "has", e), a.hasOwnProperty(e);
}
class Jn {
  constructor(a = !1, t = !1) {
    this._isReadonly = a, this._isShallow = t;
  }
  get(a, t, l) {
    if (t === "__v_skip") return a.__v_skip;
    const n = this._isReadonly, i = this._isShallow;
    if (t === "__v_isReactive")
      return !n;
    if (t === "__v_isReadonly")
      return n;
    if (t === "__v_isShallow")
      return i;
    if (t === "__v_raw")
      return l === (n ? i ? _s : Zn : i ? Qn : Xn).get(a) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(a) === Object.getPrototypeOf(l) ? a : void 0;
    const s = R(a);
    if (!n) {
      let r;
      if (s && (r = fs[t]))
        return r;
      if (t === "hasOwnProperty")
        return cs;
    }
    const u = Reflect.get(
      a,
      t,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Ve(a) ? a : l
    );
    if ((Ue(t) ? qn.has(t) : ds(t)) || (n || me(a, "get", t), i))
      return u;
    if (/* @__PURE__ */ Ve(u)) {
      const r = s && Cl(t) ? u : u.value;
      return n && J(r) ? /* @__PURE__ */ pl(r) : r;
    }
    return J(u) ? n ? /* @__PURE__ */ pl(u) : /* @__PURE__ */ It(u) : u;
  }
}
class Yn extends Jn {
  constructor(a = !1) {
    super(!1, a);
  }
  set(a, t, l, n) {
    let i = a[t];
    const s = R(a) && Cl(t);
    if (!this._isShallow) {
      const d = /* @__PURE__ */ qe(i);
      if (!/* @__PURE__ */ Ce(l) && !/* @__PURE__ */ qe(l) && (i = /* @__PURE__ */ G(i), l = /* @__PURE__ */ G(l)), !s && /* @__PURE__ */ Ve(i) && !/* @__PURE__ */ Ve(l))
        return d || (i.value = l), !0;
    }
    const u = s ? Number(t) < a.length : K(a, t), r = Reflect.set(
      a,
      t,
      l,
      /* @__PURE__ */ Ve(a) ? a : n
    );
    return a === /* @__PURE__ */ G(n) && r && (u ? je(l, i) && ea(a, "set", t, l) : ea(a, "add", t, l)), r;
  }
  deleteProperty(a, t) {
    const l = K(a, t);
    a[t];
    const n = Reflect.deleteProperty(a, t);
    return n && l && ea(a, "delete", t, void 0), n;
  }
  has(a, t) {
    const l = Reflect.has(a, t);
    return (!Ue(t) || !qn.has(t)) && me(a, "has", t), l;
  }
  ownKeys(a) {
    return me(
      a,
      "iterate",
      R(a) ? "length" : xa
    ), Reflect.ownKeys(a);
  }
}
class ms extends Jn {
  constructor(a = !1) {
    super(!0, a);
  }
  set(a, t) {
    return !0;
  }
  deleteProperty(a, t) {
    return !0;
  }
}
const Vs = /* @__PURE__ */ new Yn(), ps = /* @__PURE__ */ new ms(), gs = /* @__PURE__ */ new Yn(!0);
const Vl = (e) => e, ft = (e) => Reflect.getPrototypeOf(e);
function hs(e, a, t) {
  return function(...l) {
    const n = this.__v_raw, i = /* @__PURE__ */ G(n), s = ua(i), u = e === "entries" || e === Symbol.iterator && s, r = e === "keys" && s, d = n[e](...l), f = t ? Vl : a ? oa : Me;
    return !a && me(
      i,
      "iterate",
      r ? ml : xa
    ), ue(
      // inheriting all iterator properties
      Object.create(d),
      {
        // iterator protocol
        next() {
          const { value: m, done: V } = d.next();
          return V ? { value: m, done: V } : {
            value: u ? [f(m[0]), f(m[1])] : f(m),
            done: V
          };
        }
      }
    );
  };
}
function dt(e) {
  return function(...a) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function xs(e, a) {
  const t = {
    get(n) {
      const i = this.__v_raw, s = /* @__PURE__ */ G(i), u = /* @__PURE__ */ G(n);
      e || (je(n, u) && me(s, "get", n), me(s, "get", u));
      const { has: r } = ft(s), d = a ? Vl : e ? oa : Me;
      if (r.call(s, n))
        return d(i.get(n));
      if (r.call(s, u))
        return d(i.get(u));
      i !== s && i.get(n);
    },
    get size() {
      const n = this.__v_raw;
      return !e && me(/* @__PURE__ */ G(n), "iterate", xa), n.size;
    },
    has(n) {
      const i = this.__v_raw, s = /* @__PURE__ */ G(i), u = /* @__PURE__ */ G(n);
      return e || (je(n, u) && me(s, "has", n), me(s, "has", u)), n === u ? i.has(n) : i.has(n) || i.has(u);
    },
    forEach(n, i) {
      const s = this, u = s.__v_raw, r = /* @__PURE__ */ G(u), d = a ? Vl : e ? oa : Me;
      return !e && me(r, "iterate", xa), u.forEach((f, m) => n.call(i, d(f), d(m), s));
    }
  };
  return ue(
    t,
    e ? {
      add: dt("add"),
      set: dt("set"),
      delete: dt("delete"),
      clear: dt("clear")
    } : {
      add(n) {
        const i = /* @__PURE__ */ G(this), s = ft(i), u = /* @__PURE__ */ G(n), r = !a && !/* @__PURE__ */ Ce(n) && !/* @__PURE__ */ qe(n) ? u : n;
        return s.has.call(i, r) || je(n, r) && s.has.call(i, n) || je(u, r) && s.has.call(i, u) || (i.add(r), ea(i, "add", r, r)), this;
      },
      set(n, i) {
        !a && !/* @__PURE__ */ Ce(i) && !/* @__PURE__ */ qe(i) && (i = /* @__PURE__ */ G(i));
        const s = /* @__PURE__ */ G(this), { has: u, get: r } = ft(s);
        let d = u.call(s, n);
        d || (n = /* @__PURE__ */ G(n), d = u.call(s, n));
        const f = r.call(s, n);
        return s.set(n, i), d ? je(i, f) && ea(s, "set", n, i) : ea(s, "add", n, i), this;
      },
      delete(n) {
        const i = /* @__PURE__ */ G(this), { has: s, get: u } = ft(i);
        let r = s.call(i, n);
        r || (n = /* @__PURE__ */ G(n), r = s.call(i, n)), u && u.call(i, n);
        const d = i.delete(n);
        return r && ea(i, "delete", n, void 0), d;
      },
      clear() {
        const n = /* @__PURE__ */ G(this), i = n.size !== 0, s = n.clear();
        return i && ea(
          n,
          "clear",
          void 0,
          void 0
        ), s;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((n) => {
    t[n] = hs(n, e, a);
  }), t;
}
function Fl(e, a) {
  const t = xs(e, a);
  return (l, n, i) => n === "__v_isReactive" ? !e : n === "__v_isReadonly" ? e : n === "__v_isShallow" ? a : n === "__v_raw" ? l : Reflect.get(
    K(t, n) && n in l ? t : l,
    n,
    i
  );
}
const bs = {
  get: /* @__PURE__ */ Fl(!1, !1)
}, vs = {
  get: /* @__PURE__ */ Fl(!1, !0)
}, ys = {
  get: /* @__PURE__ */ Fl(!0, !1)
};
const Xn = /* @__PURE__ */ new WeakMap(), Qn = /* @__PURE__ */ new WeakMap(), Zn = /* @__PURE__ */ new WeakMap(), _s = /* @__PURE__ */ new WeakMap();
function Ss(e) {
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
function It(e) {
  return /* @__PURE__ */ qe(e) ? e : Ol(
    e,
    !1,
    Vs,
    bs,
    Xn
  );
}
// @__NO_SIDE_EFFECTS__
function ws(e) {
  return Ol(
    e,
    !1,
    gs,
    vs,
    Qn
  );
}
// @__NO_SIDE_EFFECTS__
function pl(e) {
  return Ol(
    e,
    !0,
    ps,
    ys,
    Zn
  );
}
function Ol(e, a, t, l, n) {
  if (!J(e) || e.__v_raw && !(a && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const i = n.get(e);
  if (i)
    return i;
  const s = Ss(zi(e));
  if (s === 0)
    return e;
  const u = new Proxy(
    e,
    s === 2 ? l : t
  );
  return n.set(e, u), u;
}
// @__NO_SIDE_EFFECTS__
function ra(e) {
  return /* @__PURE__ */ qe(e) ? /* @__PURE__ */ ra(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function qe(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Ce(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Tl(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function G(e) {
  const a = e && e.__v_raw;
  return a ? /* @__PURE__ */ G(a) : e;
}
function Cs(e) {
  return !K(e, "__v_skip") && Object.isExtensible(e) && Rn(e, "__v_skip", !0), e;
}
const Me = (e) => J(e) ? /* @__PURE__ */ It(e) : e, oa = (e) => J(e) ? /* @__PURE__ */ pl(e) : e;
// @__NO_SIDE_EFFECTS__
function Ve(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Xt(e) {
  return As(e, !1);
}
function As(e, a) {
  return /* @__PURE__ */ Ve(e) ? e : new Ms(e, a);
}
class Ms {
  constructor(a, t) {
    this.dep = new El(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? a : /* @__PURE__ */ G(a), this._value = t ? a : Me(a), this.__v_isShallow = t;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(a) {
    const t = this._rawValue, l = this.__v_isShallow || /* @__PURE__ */ Ce(a) || /* @__PURE__ */ qe(a);
    a = l ? a : /* @__PURE__ */ G(a), je(a, t) && (this._rawValue = a, this._value = l ? a : Me(a), this.dep.trigger());
  }
}
function h(e) {
  return /* @__PURE__ */ Ve(e) ? e.value : e;
}
const Ps = {
  get: (e, a, t) => a === "__v_raw" ? e : h(Reflect.get(e, a, t)),
  set: (e, a, t, l) => {
    const n = e[a];
    return /* @__PURE__ */ Ve(n) && !/* @__PURE__ */ Ve(t) ? (n.value = t, !0) : Reflect.set(e, a, t, l);
  }
};
function ei(e) {
  return /* @__PURE__ */ ra(e) ? e : new Proxy(e, Ps);
}
class Es {
  constructor(a, t, l) {
    this.fn = a, this.setter = t, this._value = void 0, this.dep = new El(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ya - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = l;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    ee !== this)
      return Hn(this, !0), !0;
  }
  get value() {
    const a = this.dep.track();
    return Kn(this), a && (a.version = this.dep.version), this._value;
  }
  set value(a) {
    this.setter && this.setter(a);
  }
}
// @__NO_SIDE_EFFECTS__
function Fs(e, a, t = !1) {
  let l, n;
  return N(e) ? l = e : (l = e.get, n = e.set), new Es(l, n, t);
}
const ct = {}, yt = /* @__PURE__ */ new WeakMap();
let ga;
function Os(e, a = !1, t = ga) {
  if (t) {
    let l = yt.get(t);
    l || yt.set(t, l = []), l.push(e);
  }
}
function Ts(e, a, t = ae) {
  const { immediate: l, deep: n, once: i, scheduler: s, augmentJob: u, call: r } = t, d = (C) => n ? C : /* @__PURE__ */ Ce(C) || n === !1 || n === 0 ? sa(C, 1) : sa(C);
  let f, m, V, y, L = !1, F = !1;
  if (/* @__PURE__ */ Ve(e) ? (m = () => e.value, L = /* @__PURE__ */ Ce(e)) : /* @__PURE__ */ ra(e) ? (m = () => d(e), L = !0) : R(e) ? (F = !0, L = e.some((C) => /* @__PURE__ */ ra(C) || /* @__PURE__ */ Ce(C)), m = () => e.map((C) => {
    if (/* @__PURE__ */ Ve(C))
      return C.value;
    if (/* @__PURE__ */ ra(C))
      return d(C);
    if (N(C))
      return r ? r(C, 2) : C();
  })) : N(e) ? a ? m = r ? () => r(e, 2) : e : m = () => {
    if (V) {
      Ge();
      try {
        V();
      } finally {
        ze();
      }
    }
    const C = ga;
    ga = f;
    try {
      return r ? r(e, 3, [y]) : e(y);
    } finally {
      ga = C;
    }
  } : m = Ke, a && n) {
    const C = m, j = n === !0 ? 1 / 0 : n;
    m = () => sa(C(), j);
  }
  const U = us(), H = () => {
    f.stop(), U && U.active && wl(U.effects, f);
  };
  if (i && a) {
    const C = a;
    a = (...j) => {
      try {
        return C(...j);
      } finally {
        H();
      }
    };
  }
  let B = F ? new Array(e.length).fill(ct) : ct;
  const w = (C) => {
    if (!(!(f.flags & 1) || !f.dirty && !C))
      if (a) {
        const j = f.run();
        if (C || n || L || (F ? j.some((Se, ce) => je(Se, B[ce])) : je(j, B))) {
          const Se = ga;
          Ge();
          try {
            V && V(), ga = f;
            const ce = [
              j,
              // pass undefined as the old value when it's changed for the first time
              B === ct ? void 0 : F && B[0] === ct ? [] : B,
              y
            ];
            B = j, r ? r(a, 3, ce) : (
              // @ts-expect-error
              a(...ce)
            );
          } finally {
            ga = Se, ze();
          }
        }
      } else
        f.run();
  };
  return u && u(w), f = new Bn(m), f.scheduler = s ? () => s(w, !1) : w, y = (C) => Os(C, !1, f), V = f.onStop = () => {
    const C = yt.get(f);
    if (C) {
      if (r)
        r(C, 4);
      else
        for (const j of C) j();
      yt.delete(f);
    }
  }, a ? l ? w(!0) : B = f.run() : s ? s(w.bind(null, !0), !0) : f.run(), H.pause = f.pause.bind(f), H.resume = f.resume.bind(f), H.stop = H, H;
}
function sa(e, a = 1 / 0, t) {
  if (a <= 0 || !J(e) || e.__v_skip || (t = t || /* @__PURE__ */ new Map(), (t.get(e) || 0) >= a))
    return e;
  if (t.set(e, a), a--, /* @__PURE__ */ Ve(e))
    sa(e.value, a, t);
  else if (R(e))
    for (let l = 0; l < e.length; l++)
      sa(e[l], a, t);
  else if (vt(e) || ua(e))
    e.forEach((l) => {
      sa(l, a, t);
    });
  else if (Dn(e)) {
    for (const l in e)
      sa(e[l], a, t);
    for (const l of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, l) && sa(e[l], a, t);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function st(e, a, t, l) {
  try {
    return l ? e(...l) : e();
  } catch (n) {
    $t(n, a, t);
  }
}
function De(e, a, t, l) {
  if (N(e)) {
    const n = st(e, a, t, l);
    return n && On(n) && n.catch((i) => {
      $t(i, a, t, void 0, !0);
    }), n;
  }
  if (R(e)) {
    const n = [];
    for (let i = 0; i < e.length; i++)
      n.push(De(e[i], a, t, l));
    return n;
  }
}
function $t(e, a, t, l = !0, n = !1) {
  const i = a ? a.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: u } = a && a.appContext.config || ae;
  if (a) {
    let r = a.parent;
    const d = a.proxy, f = `https://vuejs.org/error-reference/#runtime-${t}`;
    for (; r; ) {
      const m = r.ec;
      if (m && !r.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!n || r.scope.active)) {
        for (let V = 0; V < m.length; V++)
          if (m[V](e, d, f) === !1)
            return;
      }
      r = r.parent;
    }
    if (s) {
      Ge(), st(s, null, 10, [
        e,
        d,
        f
      ]), ze();
      return;
    }
  }
  Ds(e, t, i, l, u);
}
function Ds(e, a, t, l = !0, n = !1) {
  if (n)
    throw e;
  console.error(e);
}
const xe = [];
let Fe = -1;
const Be = [];
let ia = null, Aa = 0;
const ai = /* @__PURE__ */ Promise.resolve();
let _t = null;
function ks(e) {
  const a = _t || ai;
  return e ? a.then(this ? e.bind(this) : e) : a;
}
function Rs(e) {
  let a = Fe + 1, t = xe.length;
  for (; a < t; ) {
    const l = a + t >>> 1, n = xe[l], i = Qa(n);
    i < e || i === e && n.flags & 2 ? a = l + 1 : t = l;
  }
  return a;
}
function Dl(e) {
  if (!(e.flags & 1)) {
    const a = Qa(e), t = xe[xe.length - 1];
    !t || // fast path when the job id is larger than the tail
    !(e.flags & 2) && a >= Qa(t) ? xe.push(e) : xe.splice(Rs(a), 0, e), e.flags |= 1, ti();
  }
}
function ti() {
  _t || (_t = ai.then(ii));
}
function Ls(e) {
  if (!R(e))
    ia && e.id === -1 ? ia.splice(Aa + 1, 0, e) : e.flags & 1 || (Be.push(e), e.flags |= 1);
  else
    for (let a = 0; a < e.length; a++)
      Be.push(e[a]);
  ti();
}
function li(e, a, t, l = Fe + 1) {
  for (; l < xe.length; l++) {
    const n = xe[l];
    if (n && n.flags & 2) {
      if (e && n.id !== e.uid || a !== void 0 && !(n.id >= a))
        continue;
      xe.splice(l, 1), l = e ? l - 1 : Fe, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
    }
  }
}
function ni(e, a, t = 0) {
  if (Be.length) {
    let l = Be, n = 0;
    if (a) {
      l = [];
      for (let s = 0; s < Be.length; s++) {
        const u = Be[s];
        (u.i !== void 0 ? !u.i || u.i.uid < t : a.has(u)) ? Be[n++] = u : l.push(u);
      }
    }
    const i = [...new Set(l)].sort((s, u) => Qa(s) - Qa(u));
    if (Be.length = n, ia) {
      for (let s = 0; s < i.length; s++)
        ia.push(i[s]);
      return;
    }
    for (ia = i, Aa = 0; Aa < ia.length; Aa++) {
      const s = ia[Aa];
      s.flags & 4 && (s.flags &= -2), s.flags & 8 || s(), s.flags &= -2;
    }
    ia = null, Aa = 0;
  }
}
let Qt = !1;
function Is(e, a) {
  if (Qt) {
    e();
    return;
  }
  const t = a === void 0 ? void 0 : new Set(Be);
  e(), Qt = !0;
  try {
    li(void 0, a), ni(void 0, t, a);
  } finally {
    Qt = !1;
  }
}
const Qa = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function ii(e) {
  try {
    for (Fe = 0; Fe < xe.length; Fe++) {
      const a = xe[Fe];
      a && !(a.flags & 8) && (a.flags & 4 && (a.flags &= -2), st(
        a,
        a.i,
        a.i ? 15 : 14
      ), a.flags & 4 || (a.flags &= -2));
    }
  } finally {
    for (; Fe < xe.length; Fe++) {
      const a = xe[Fe];
      a && (a.flags &= -2);
    }
    Fe = -1, xe.length = 0, ni(), _t = null, (xe.length || Be.length) && ii();
  }
}
let We = null, si = null;
function St(e) {
  const a = We;
  return We = e, si = e && e.type.__scopeId || null, a;
}
function $s(e, a = We, t) {
  if (!a || e._n)
    return e;
  const l = (...n) => {
    l._d && At(-1);
    const i = St(a), s = ba.length;
    let u;
    try {
      u = e(...n);
    } finally {
      for (let r = ba.length; r > s; r--) Ei();
      St(i), l._d && At(1);
    }
    return u;
  };
  return l._n = !0, l._c = !0, l._d = !0, l;
}
function Va(e, a, t, l) {
  let n = e;
  if (l === "beforeMount")
    e._mount = e;
  else if (l === "beforeUpdate") {
    const u = a && a._mount;
    u && (u._latest = e, e._mount = u);
  } else if (l === "mounted") {
    const u = e._latest;
    e._mount = e._latest = void 0, u && (n = u, u._mount = void 0);
  }
  const i = n.dirs, s = a && a.dirs;
  for (let u = 0; u < i.length; u++) {
    let r = i[u];
    s ? r.oldValue = s[u].value : l === "mounted" && r.oldValue !== void 0 && (r = ue({}, r, { oldValue: void 0 }));
    let d = r.dir[l];
    d && (Ge(), De(d, t, 8, [
      e.el,
      r,
      n,
      a
    ]), ze());
  }
}
function Bs(e, a) {
  if (be) {
    let t = be.provides;
    const l = be.parent && be.parent.provides;
    l === t && (t = be.provides = Object.create(l)), t[e] = a;
  }
}
function Ae(e, a, t = !1) {
  const l = $u();
  if (l || Ma) {
    let n = Ma ? Ma._context.provides : l ? l.parent == null || l.ce ? l.vnode.appContext && l.vnode.appContext.provides : l.parent.provides : void 0;
    if (n && e in n)
      return n[e];
    if (arguments.length > 1)
      return t && N(a) ? a.call(l && l.proxy) : a;
  }
}
const Ns = /* @__PURE__ */ Symbol.for("v-scx"), Hs = () => Ae(Ns);
function Zt(e, a, t) {
  return ui(e, a, t);
}
function ui(e, a, t = ae) {
  const { immediate: l, deep: n, flush: i, once: s } = t, u = ue({}, t), r = a && l || !a && i !== "post";
  let d;
  if (it) {
    if (i === "sync") {
      const y = Hs();
      d = y.__watcherHandles || (y.__watcherHandles = []);
    } else if (!r) {
      const y = () => {
      };
      return y.stop = Ke, y.resume = Ke, y.pause = Ke, y;
    }
  }
  const f = be;
  u.call = (y, L, F) => De(y, f, L, F);
  let m = !1;
  i === "post" ? u.scheduler = (y) => {
    y.i = f, he(y, f && f.suspense);
  } : i !== "sync" && (m = !0, u.scheduler = (y, L) => {
    L ? y() : Dl(y);
  }), u.augmentJob = (y) => {
    a && (y.flags |= 4), m && (y.flags |= 2, f && (y.id = f.uid, y.i = f));
  };
  const V = Ts(e, a, u);
  return it && (d ? d.push(V) : r && V()), V;
}
function js(e, a, t) {
  const l = this.proxy, n = ne(e) ? e.includes(".") ? ri(l, e) : () => l[e] : e.bind(l, l);
  let i;
  N(a) ? i = a : (i = a.handler, t = a);
  const s = ut(this), u = ui(n, i.bind(l), t);
  return s(), u;
}
function ri(e, a) {
  const t = a.split(".");
  return () => {
    let l = e;
    for (let n = 0; n < t.length && l; n++)
      l = l[t[n]];
    return l;
  };
}
const Ws = /* @__PURE__ */ Symbol("_vte"), Bt = (e) => e.__isTeleport, el = /* @__PURE__ */ Symbol("_leaveCb");
function Ks(e) {
  let a = e[0];
  if (e.length > 1) {
    for (const t of e)
      if (t.type !== ke) {
        a = t;
        break;
      }
  }
  return a;
}
function oi(e) {
  if (!kl(e))
    return Bt(e.type) && e.children ? Ks(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: a, children: t } = e;
  if (t) {
    if (a & 16)
      return t[0];
    if (a & 32 && N(t.default))
      return t.default();
  }
}
function Ka(e, a) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = a;
    const t = e.component.subTree;
    Ka(
      Bt(t.type) && oi(t) || t,
      a
    );
  } else if (e.shapeFlag & 128) {
    const t = e.suspense;
    if (t) {
      const l = t.isHydrating ? t.pendingBranch : t.activeBranch;
      l && Ka(l, a.clone(l));
    } else
      e.ssContent.transition = a.clone(e.ssContent), e.ssFallback.transition = a.clone(e.ssFallback);
  } else if (e.transition = a, e.type === q && R(e.children)) {
    const t = gi(e.children, !1);
    t && Ka(t, a);
  }
}
function gl(e) {
  if (e.component)
    return gl(e.component.subTree);
  if (e.type === q) {
    const a = R(e.children) && gi(e.children, !1);
    return a ? gl(a) : void 0;
  }
  if (e.type !== ke)
    return e;
}
// @__NO_SIDE_EFFECTS__
function fa(e, a) {
  return N(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    ue({ name: e.name }, a, { setup: e })
  ) : e;
}
function fi(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function en(e, a) {
  let t;
  return !!((t = Object.getOwnPropertyDescriptor(e, a)) && !t.configurable);
}
const wt = /* @__PURE__ */ new WeakMap();
function Ua(e, a, t, l, n = !1) {
  if (R(e)) {
    e.forEach(
      (F, U) => Ua(
        F,
        a && (R(a) ? a[U] : a),
        t,
        l,
        n
      )
    );
    return;
  }
  if (Ga(l) && !n) {
    l.shapeFlag & 512 && l.type.__asyncResolved && l.component.subTree.component && Ua(e, a, t, l.component.subTree);
    return;
  }
  const i = l.shapeFlag & 4 ? Il(l.component) : l.el, s = n ? null : i, { i: u, r } = e, d = a && a.r, f = u.refs === ae ? u.refs = {} : u.refs, m = u.setupState, V = /* @__PURE__ */ G(m), y = m === ae ? Fn : (F) => en(f, F) ? !1 : K(V, F), L = (F, U) => !(U && en(f, U));
  if (d != null && d !== r) {
    if (an(a), ne(d))
      f[d] = null, y(d) && (m[d] = null);
    else if (/* @__PURE__ */ Ve(d)) {
      const F = a;
      L(d, F.k) && (d.value = null), F.k && (f[F.k] = null);
    }
  }
  if (N(r))
    st(r, u, 12, [s, f]);
  else {
    const F = ne(r), U = /* @__PURE__ */ Ve(r);
    if (F || U) {
      const H = () => {
        if (e.f) {
          const B = F ? y(r) ? m[r] : f[r] : L() || !e.k ? r.value : f[e.k];
          if (n)
            R(B) && wl(B, i);
          else if (R(B))
            B.includes(i) || B.push(i);
          else if (F)
            f[r] = [i], y(r) && (m[r] = f[r]);
          else {
            const w = [i];
            L(r, e.k) && (r.value = w), e.k && (f[e.k] = w);
          }
        } else F ? (f[r] = s, y(r) && (m[r] = s)) : U && (L(r, e.k) && (r.value = s), e.k && (f[e.k] = s));
      };
      if (s) {
        const B = () => {
          H(), wt.delete(e);
        };
        B.id = -1, wt.set(e, B), he(B, t);
      } else
        an(e), H();
    }
  }
}
function an(e) {
  const a = wt.get(e);
  a && (a.flags |= 8, wt.delete(e));
}
Dt().requestIdleCallback;
Dt().cancelIdleCallback;
const Ga = (e) => !!e.type.__asyncLoader, kl = (e) => e.type.__isKeepAlive;
function Us(e, a) {
  di(e, "a", a);
}
function Gs(e, a) {
  di(e, "da", a);
}
function di(e, a, t = be) {
  const l = e.__wdc || (e.__wdc = () => {
    let n = t;
    for (; n; ) {
      if (n.isDeactivated)
        return;
      n = n.parent;
    }
    return e();
  });
  if (Za(a, l, t), t) {
    let n = t.parent;
    for (; n && n.parent; )
      kl(n.parent.vnode) && zs(l, a, t, n), n = n.parent;
  }
}
function zs(e, a, t, l) {
  const n = Za(
    a,
    e,
    l,
    !0
    /* prepend */
  ), i = Za(
    "um",
    () => wl(l[a], n),
    t
  );
  i.flags = 16;
}
function Za(e, a, t = be, l = !1) {
  if (t) {
    const n = t[e] || (t[e] = []), i = a.__weh || (a.__weh = (...s) => {
      Ge();
      const u = ut(t), r = De(a, t, e, s);
      return u(), ze(), r;
    });
    return l ? n.unshift(i) : n.push(i), i;
  }
}
const aa = (e) => (a, t = be) => {
  (!it || e === "sp") && Za(e, (...l) => a(...l), t);
}, qs = aa("bm"), Js = aa("m"), Ys = aa(
  "bu"
), Xs = aa("u"), Qs = aa(
  "bum"
), Zs = aa("um"), eu = aa(
  "sp"
), au = aa("rtg"), tu = aa("rtc");
function lu(e, a = be) {
  Za("ec", e, a);
}
const nu = /* @__PURE__ */ Symbol.for("v-ndc");
function de(e, a, t, l) {
  let n;
  const i = t, s = R(e);
  if (s || ne(e)) {
    const u = s && /* @__PURE__ */ ra(e);
    let r = !1, d = !1;
    u && (r = !/* @__PURE__ */ Ce(e), d = /* @__PURE__ */ qe(e), e = Lt(e)), n = new Array(e.length);
    for (let f = 0, m = e.length; f < m; f++)
      n[f] = a(
        r ? d ? oa(Me(e[f])) : Me(e[f]) : e[f],
        f,
        void 0,
        i
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      n = [];
    else {
      n = new Array(e);
      for (let u = 0; u < e; u++)
        n[u] = a(u + 1, u, void 0, i);
    }
  else if (J(e))
    if (e[Symbol.iterator])
      n = Array.from(
        e,
        (u, r) => a(u, r, void 0, i)
      );
    else {
      const u = Object.keys(e);
      n = new Array(u.length);
      for (let r = 0, d = u.length; r < d; r++) {
        const f = u[r];
        n[r] = a(e[f], f, r, i);
      }
    }
  else
    n = [];
  return n;
}
const hl = (e) => e ? ki(e) ? Il(e) : hl(e.parent) : null, za = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ ue(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => hl(e.parent),
    $root: (e) => hl(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => mi(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Dl(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = ks.bind(e.proxy)),
    $watch: (e) => js.bind(e)
  })
), al = (e, a) => e !== ae && !e.__isScriptSetup && K(e, a), iu = {
  get({ _: e }, a) {
    if (a === "__v_skip")
      return !0;
    const { ctx: t, setupState: l, data: n, props: i, accessCache: s, type: u, appContext: r } = e;
    if (a[0] !== "$") {
      const V = s[a];
      if (V !== void 0)
        switch (V) {
          case 1:
            return l[a];
          case 2:
            return n[a];
          case 4:
            return t[a];
          case 3:
            return i[a];
        }
      else {
        if (al(l, a))
          return s[a] = 1, l[a];
        if (n !== ae && K(n, a))
          return s[a] = 2, n[a];
        if (K(i, a))
          return s[a] = 3, i[a];
        if (t !== ae && K(t, a))
          return s[a] = 4, t[a];
        xl && (s[a] = 0);
      }
    }
    const d = za[a];
    let f, m;
    if (d)
      return a === "$attrs" && me(e.attrs, "get", ""), d(e);
    if (
      // css module (injected by vue-loader)
      (f = u.__cssModules) && (f = f[a])
    )
      return f;
    if (t !== ae && K(t, a))
      return s[a] = 4, t[a];
    if (
      // global properties
      m = r.config.globalProperties, K(m, a)
    )
      return m[a];
  },
  set({ _: e }, a, t) {
    const { data: l, setupState: n, ctx: i } = e;
    return al(n, a) ? (n[a] = t, !0) : l !== ae && K(l, a) ? (l[a] = t, !0) : K(e.props, a) || a[0] === "$" && a.slice(1) in e ? !1 : (i[a] = t, !0);
  },
  has({
    _: { data: e, setupState: a, accessCache: t, ctx: l, appContext: n, props: i, type: s }
  }, u) {
    let r;
    return !!(t[u] || e !== ae && u[0] !== "$" && K(e, u) || al(a, u) || K(i, u) || K(l, u) || K(za, u) || K(n.config.globalProperties, u) || (r = s.__cssModules) && r[u]);
  },
  defineProperty(e, a, t) {
    return t.get != null ? e._.accessCache[a] = 0 : K(t, "value") && this.set(e, a, t.value, null), Reflect.defineProperty(e, a, t);
  }
};
function tn(e) {
  return R(e) ? e.reduce(
    (a, t) => (a[t] = null, a),
    {}
  ) : e;
}
let xl = !0;
function su(e) {
  const a = mi(e), t = e.proxy, l = e.ctx;
  xl = !1, a.beforeCreate && ln(a.beforeCreate, e, "bc");
  const {
    // state
    data: n,
    computed: i,
    methods: s,
    watch: u,
    provide: r,
    inject: d,
    // lifecycle
    created: f,
    beforeMount: m,
    mounted: V,
    beforeUpdate: y,
    updated: L,
    activated: F,
    deactivated: U,
    beforeDestroy: H,
    beforeUnmount: B,
    destroyed: w,
    unmounted: C,
    render: j,
    renderTracked: Se,
    renderTriggered: ce,
    errorCaptured: ve,
    serverPrefetch: _a,
    // public API
    expose: Je,
    inheritAttrs: da,
    // assets
    components: Sa,
    directives: la,
    filters: Wt
  } = a;
  if (d && uu(d, l, null), s)
    for (const te in s) {
      const Z = s[te];
      N(Z) && (l[te] = Z.bind(t));
    }
  if (n) {
    const te = n.call(t, t);
    J(te) && (e.data = /* @__PURE__ */ It(te));
  }
  if (xl = !0, i)
    for (const te in i) {
      const Z = i[te], ca = N(Z) ? Z.bind(t, t) : N(Z.get) ? Z.get.bind(t, t) : Ke, rt = !N(Z) && N(Z.set) ? Z.set.bind(t) : Ke, ma = le({
        get: ca,
        set: rt
      });
      Object.defineProperty(l, te, {
        enumerable: !0,
        configurable: !0,
        get: () => ma.value,
        set: (Pe) => ma.value = Pe
      });
    }
  if (u)
    for (const te in u)
      ci(u[te], l, t, te);
  if (r) {
    const te = N(r) ? r.call(t) : r;
    Reflect.ownKeys(te).forEach((Z) => {
      Bs(Z, te[Z]);
    });
  }
  f && ln(f, e, "c");
  function pe(te, Z) {
    R(Z) ? Z.forEach((ca) => te(ca.bind(t))) : Z && te(Z.bind(t));
  }
  if (pe(qs, m), pe(Js, V), pe(Ys, y), pe(Xs, L), pe(Us, F), pe(Gs, U), pe(lu, ve), pe(tu, Se), pe(au, ce), pe(Qs, B), pe(Zs, C), pe(eu, _a), R(Je))
    if (Je.length) {
      const te = e.exposed || (e.exposed = {});
      Je.forEach((Z) => {
        Object.defineProperty(te, Z, {
          get: () => t[Z],
          set: (ca) => t[Z] = ca,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  j && e.render === Ke && (e.render = j), da != null && (e.inheritAttrs = da), Sa && (e.components = Sa), la && (e.directives = la), _a && fi(e);
}
function uu(e, a, t = Ke) {
  R(e) && (e = bl(e));
  for (const l in e) {
    const n = e[l];
    let i;
    J(n) ? "default" in n ? i = Ae(
      n.from || l,
      n.default,
      !0
    ) : i = Ae(n.from || l) : i = Ae(n), /* @__PURE__ */ Ve(i) ? Object.defineProperty(a, l, {
      enumerable: !0,
      configurable: !0,
      get: () => i.value,
      set: (s) => i.value = s
    }) : a[l] = i;
  }
}
function ln(e, a, t) {
  De(
    R(e) ? e.map((l) => l.bind(a.proxy)) : e.bind(a.proxy),
    a,
    t
  );
}
function ci(e, a, t, l) {
  let n = l.includes(".") ? ri(t, l) : () => t[l];
  if (ne(e)) {
    const i = a[e];
    N(i) && Zt(n, i);
  } else if (N(e))
    Zt(n, e.bind(t));
  else if (J(e))
    if (R(e))
      e.forEach((i) => ci(i, a, t, l));
    else {
      const i = N(e.handler) ? e.handler.bind(t) : a[e.handler];
      N(i) && Zt(n, i, e);
    }
}
function mi(e) {
  const a = e.type, { mixins: t, extends: l } = a, {
    mixins: n,
    optionsCache: i,
    config: { optionMergeStrategies: s }
  } = e.appContext, u = i.get(a);
  let r;
  return u ? r = u : !n.length && !t && !l ? r = a : (r = {}, n.length && n.forEach(
    (d) => Ct(r, d, s, !0)
  ), Ct(r, a, s)), J(a) && i.set(a, r), r;
}
function Ct(e, a, t, l = !1) {
  const { mixins: n, extends: i } = a;
  i && Ct(e, i, t, !0), n && n.forEach(
    (s) => Ct(e, s, t, !0)
  );
  for (const s in a)
    if (!(l && s === "expose")) {
      const u = ru[s] || t && t[s];
      e[s] = u ? u(e[s], a[s]) : a[s];
    }
  return e;
}
const ru = {
  data: nn,
  props: sn,
  emits: sn,
  // objects
  methods: $a,
  computed: $a,
  // lifecycle
  beforeCreate: ge,
  created: ge,
  beforeMount: ge,
  mounted: ge,
  beforeUpdate: ge,
  updated: ge,
  beforeDestroy: ge,
  beforeUnmount: ge,
  destroyed: ge,
  unmounted: ge,
  activated: ge,
  deactivated: ge,
  errorCaptured: ge,
  serverPrefetch: ge,
  // assets
  components: $a,
  directives: $a,
  // watch
  watch: fu,
  // provide / inject
  provide: nn,
  inject: ou
};
function nn(e, a) {
  return a ? e ? function() {
    return ue(
      N(e) ? e.call(this, this) : e,
      N(a) ? a.call(this, this) : a
    );
  } : a : e;
}
function ou(e, a) {
  return $a(bl(e), bl(a));
}
function bl(e) {
  if (R(e)) {
    const a = {};
    for (let t = 0; t < e.length; t++)
      a[e[t]] = e[t];
    return a;
  }
  return e;
}
function ge(e, a) {
  return e ? [...new Set([].concat(e, a))] : a;
}
function $a(e, a) {
  return e ? ue(/* @__PURE__ */ Object.create(null), e, a) : a;
}
function sn(e, a) {
  return e ? R(e) && R(a) ? [.../* @__PURE__ */ new Set([...e, ...a])] : ue(
    /* @__PURE__ */ Object.create(null),
    tn(e),
    tn(a ?? {})
  ) : a;
}
function fu(e, a) {
  if (!e) return a;
  if (!a) return e;
  const t = ue(/* @__PURE__ */ Object.create(null), e);
  for (const l in a)
    t[l] = ge(e[l], a[l]);
  return t;
}
function Vi() {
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
let du = 0;
function cu(e, a) {
  return function(l, n = null) {
    N(l) || (l = ue({}, l)), n != null && !J(n) && (n = null);
    const i = Vi(), s = /* @__PURE__ */ new WeakSet(), u = [];
    let r = !1;
    const d = i.app = {
      _uid: du++,
      _component: l,
      _props: n,
      _container: null,
      _context: i,
      _instance: null,
      version: Uu,
      get config() {
        return i.config;
      },
      set config(f) {
      },
      use(f, ...m) {
        return s.has(f) || (f && N(f.install) ? (s.add(f), f.install(d, ...m)) : N(f) && (s.add(f), f(d, ...m))), d;
      },
      mixin(f) {
        return i.mixins.includes(f) || i.mixins.push(f), d;
      },
      component(f, m) {
        return m ? (i.components[f] = m, d) : i.components[f];
      },
      directive(f, m) {
        return m ? (i.directives[f] = m, d) : i.directives[f];
      },
      mount(f, m, V) {
        if (!r) {
          const y = d._ceVNode || $(l, n);
          return y.appContext = i, V === !0 ? V = "svg" : V === !1 && (V = void 0), e(y, f, V), r = !0, d._container = f, f.__vue_app__ = d, Il(y.component);
        }
      },
      onUnmount(f) {
        u.push(f);
      },
      unmount() {
        r && (De(
          u,
          d._instance,
          16
        ), e(null, d._container), delete d._container.__vue_app__);
      },
      provide(f, m) {
        return i.provides[f] = m, d;
      },
      runWithContext(f) {
        const m = Ma;
        Ma = d;
        try {
          return f();
        } finally {
          Ma = m;
        }
      }
    };
    return d;
  };
}
let Ma = null;
const mu = (e, a) => a === "modelValue" || a === "model-value" ? e.modelModifiers : e[`${a}Modifiers`] || e[`${Oe(a)}Modifiers`] || e[`${ya(a)}Modifiers`];
function Vu(e, a, ...t) {
  if (e.isUnmounted) return;
  const l = e.vnode.props || ae;
  let n = t;
  const i = a.startsWith("update:"), s = i && mu(l, a.slice(7));
  s && (s.trim && (n = t.map((f) => ne(f) ? f.trim() : f)), s.number && (n = n.map(Xi)));
  let u, r = l[u = Ut(a)] || // also try camelCase event handler (#2249)
  l[u = Ut(Oe(a))];
  !r && i && (r = l[u = Ut(ya(a))]), r && De(
    r,
    e,
    6,
    n
  );
  const d = l[u + "Once"];
  if (d) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[u])
      return;
    e.emitted[u] = !0, De(
      d,
      e,
      6,
      n
    );
  }
}
const pu = /* @__PURE__ */ new WeakMap();
function pi(e, a, t = !1) {
  const l = t ? pu : a.emitsCache, n = l.get(e);
  if (n !== void 0)
    return n;
  const i = e.emits;
  let s = {}, u = !1;
  if (!N(e)) {
    const r = (d) => {
      const f = pi(d, a, !0);
      f && (u = !0, ue(s, f));
    };
    !t && a.mixins.length && a.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
  }
  return !i && !u ? (J(e) && l.set(e, null), null) : (R(i) ? i.forEach((r) => s[r] = null) : ue(s, i), J(e) && l.set(e, s), s);
}
function Nt(e, a) {
  return !e || !Ft(a) ? !1 : (a = a.slice(2), a = a === "Once" ? a : a.replace(/Once$/, ""), K(e, a[0].toLowerCase() + a.slice(1)) || K(e, ya(a)) || K(e, a));
}
function un(e) {
  const {
    type: a,
    vnode: t,
    proxy: l,
    withProxy: n,
    propsOptions: [i],
    slots: s,
    attrs: u,
    emit: r,
    render: d,
    renderCache: f,
    props: m,
    data: V,
    setupState: y,
    ctx: L,
    inheritAttrs: F
  } = e, U = St(e);
  let H, B;
  try {
    if (t.shapeFlag & 4) {
      const C = n || l, j = C;
      H = Ne(
        d.call(
          j,
          C,
          f,
          m,
          y,
          V,
          L
        )
      ), B = u;
    } else {
      const C = a;
      H = Ne(
        C.length > 1 ? C(
          m,
          { attrs: u, slots: s, emit: r }
        ) : C(
          m,
          null
        )
      ), B = a.props ? u : gu(u);
    }
  } catch (C) {
    ba.length = 0, $t(C, e, 1), H = $(ke);
  }
  let w = H;
  if (B && F !== !1) {
    const C = Object.keys(B), { shapeFlag: j } = w;
    C.length && j & 7 && (i && C.some(Ot) && (B = hu(
      B,
      i
    )), w = Ea(w, B, !1, !0));
  }
  if (t.dirs && (w = Ea(w, null, !1, !0), w.dirs = w.dirs ? w.dirs.concat(t.dirs) : t.dirs), t.transition) {
    const C = Bt(w.type) && oi(w) || w;
    Ka(C, t.transition);
  }
  return H = w, St(U), H;
}
function gi(e, a = !0) {
  let t;
  for (let l = 0; l < e.length; l++) {
    const n = e[l];
    if (tt(n)) {
      if (n.type !== ke || n.children === "v-if") {
        if (t)
          return;
        t = n;
      }
    } else
      return;
  }
  return t;
}
const gu = (e) => {
  let a;
  for (const t in e)
    (t === "class" || t === "style" || Ft(t)) && ((a || (a = {}))[t] = e[t]);
  return a;
}, hu = (e, a) => {
  const t = {};
  for (const l in e)
    (!Ot(l) || !(l.slice(9) in a)) && (t[l] = e[l]);
  return t;
};
function xu(e, a, t) {
  const { props: l, children: n, component: i } = e, { props: s, children: u, patchFlag: r } = a, d = i.emitsOptions;
  if (a.dirs || a.transition)
    return !0;
  if (t && r >= 0) {
    if (r & 1024)
      return !0;
    if (r & 16)
      return l ? rn(l, s, d) : !!s;
    if (r & 8) {
      const f = a.dynamicProps;
      for (let m = 0; m < f.length; m++) {
        const V = f[m];
        if (hi(s, l, V) && !Nt(d, V))
          return !0;
      }
    }
  } else
    return (n || u) && (!u || !u.$stable) ? !0 : l === s ? !1 : l ? s ? rn(l, s, d) : !0 : !!s;
  return !1;
}
function rn(e, a, t) {
  const l = Object.keys(a);
  if (l.length !== Object.keys(e).length)
    return !0;
  for (let n = 0; n < l.length; n++) {
    const i = l[n];
    if (!K(e, i) || hi(a, e, i) && !Nt(t, i))
      return !0;
  }
  return !1;
}
function hi(e, a, t) {
  const l = e[t], n = a[t];
  return t === "style" && J(l) && J(n) ? !Rt(l, n) : l !== n;
}
function bu({ vnode: e, parent: a, suspense: t }, l) {
  for (; a; ) {
    const n = a.subTree;
    if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = l, e = n), n === e)
      (e = a.vnode).el = l, a = a.parent;
    else
      break;
  }
  t && t.activeBranch === e && (t.vnode.el = l);
}
const xi = {}, bi = () => Object.create(xi), vi = (e) => Object.getPrototypeOf(e) === xi;
function vu(e, a, t, l = !1) {
  const n = {}, i = bi();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), yi(e, a, n, i);
  for (const s in e.propsOptions[0])
    s in n || (n[s] = void 0);
  t ? e.props = l ? n : /* @__PURE__ */ ws(n) : e.type.props ? e.props = n : e.props = i, e.attrs = i;
}
function yu(e, a, t, l) {
  const {
    props: n,
    attrs: i,
    vnode: { patchFlag: s }
  } = e, u = /* @__PURE__ */ G(n), [r] = e.propsOptions;
  let d = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (l || s > 0) && !(s & 16)
  ) {
    if (s & 8) {
      const f = e.vnode.dynamicProps;
      for (let m = 0; m < f.length; m++) {
        let V = f[m];
        if (Nt(e.emitsOptions, V))
          continue;
        const y = a[V];
        if (r)
          if (K(i, V))
            y !== i[V] && (i[V] = y, d = !0);
          else {
            const L = Oe(V);
            n[L] = vl(
              r,
              u,
              L,
              y,
              e,
              !1
            );
          }
        else
          y !== i[V] && (i[V] = y, d = !0);
      }
    }
  } else {
    yi(e, a, n, i) && (d = !0);
    let f;
    for (const m in u)
      (!a || // for camelCase
      !K(a, m) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((f = ya(m)) === m || !K(a, f))) && (r ? t && // for camelCase
      (t[m] !== void 0 || // for kebab-case
      t[f] !== void 0) && (n[m] = vl(
        r,
        u,
        m,
        void 0,
        e,
        !0
      )) : delete n[m]);
    if (i !== u)
      for (const m in i)
        (!a || !K(a, m)) && (delete i[m], d = !0);
  }
  d && ea(e.attrs, "set", "");
}
function yi(e, a, t, l) {
  const [n, i] = e.propsOptions;
  let s = !1, u;
  if (a)
    for (let r in a) {
      if (Ha(r))
        continue;
      const d = a[r];
      let f;
      n && K(n, f = Oe(r)) ? !i || !i.includes(f) ? t[f] = d : (u || (u = {}))[f] = d : Nt(e.emitsOptions, r) || (!(r in l) || d !== l[r]) && (l[r] = d, s = !0);
    }
  if (i) {
    const r = /* @__PURE__ */ G(t), d = u || ae;
    for (let f = 0; f < i.length; f++) {
      const m = i[f];
      t[m] = vl(
        n,
        r,
        m,
        d[m],
        e,
        !K(d, m)
      );
    }
  }
  return s;
}
function vl(e, a, t, l, n, i) {
  const s = e[t];
  if (s != null) {
    const u = K(s, "default");
    if (u && l === void 0) {
      const r = s.default;
      if (s.type !== Function && !s.skipFactory && N(r)) {
        const { propsDefaults: d } = n;
        if (t in d)
          l = d[t];
        else {
          const f = ut(n);
          l = d[t] = r.call(
            null,
            a
          ), f();
        }
      } else
        l = r;
      n.ce && n.ce._setProp(t, l);
    }
    s[
      0
      /* shouldCast */
    ] && (i && !u ? l = !1 : s[
      1
      /* shouldCastTrue */
    ] && (l === "" || l === ya(t)) && (l = !0));
  }
  return l;
}
const _u = /* @__PURE__ */ new WeakMap();
function _i(e, a, t = !1) {
  const l = t ? _u : a.propsCache, n = l.get(e);
  if (n)
    return n;
  const i = e.props, s = {}, u = [];
  let r = !1;
  if (!N(e)) {
    const f = (m) => {
      r = !0;
      const [V, y] = _i(m, a, !0);
      ue(s, V), y && u.push(...y);
    };
    !t && a.mixins.length && a.mixins.forEach(f), e.extends && f(e.extends), e.mixins && e.mixins.forEach(f);
  }
  if (!i && !r)
    return J(e) && l.set(e, ha), ha;
  if (R(i))
    for (let f = 0; f < i.length; f++) {
      const m = Oe(i[f]);
      on(m) && (s[m] = ae);
    }
  else if (i)
    for (const f in i) {
      const m = Oe(f);
      if (on(m)) {
        const V = i[f], y = s[m] = R(V) || N(V) ? { type: V } : ue({}, V), L = y.type;
        let F = !1, U = !0;
        if (R(L))
          for (let H = 0; H < L.length; ++H) {
            const B = L[H], w = N(B) && B.name;
            if (w === "Boolean") {
              F = !0;
              break;
            } else w === "String" && (U = !1);
          }
        else
          F = N(L) && L.name === "Boolean";
        y[
          0
          /* shouldCast */
        ] = F, y[
          1
          /* shouldCastTrue */
        ] = U, (F || K(y, "default")) && u.push(m);
      }
    }
  const d = [s, u];
  return J(e) && l.set(e, d), d;
}
function on(e) {
  return e[0] !== "$" && !Ha(e);
}
const Rl = (e) => e === "_" || e === "_ctx" || e === "$stable", Ll = (e) => R(e) ? e.map(Ne) : [Ne(e)], Su = (e, a, t) => {
  if (a._n)
    return a;
  const l = $s((...n) => Ll(a(...n)), t);
  return l._c = !1, l;
}, Si = (e, a, t) => {
  const l = e._ctx;
  for (const n in e) {
    if (Rl(n)) continue;
    const i = e[n];
    if (N(i))
      a[n] = Su(n, i, l);
    else if (i != null) {
      const s = Ll(i);
      a[n] = () => s;
    }
  }
}, wi = (e, a) => {
  const t = Ll(a);
  e.slots.default = () => t;
}, Ci = (e, a, t) => {
  for (const l in a)
    (t || !Rl(l)) && (e[l] = a[l]);
}, wu = (e, a, t) => {
  const l = e.slots = bi();
  if (e.vnode.shapeFlag & 32) {
    const n = a._;
    n ? (Ci(l, a, t), t && Rn(l, "_", n, !0)) : Si(a, l);
  } else a && wi(e, a);
}, Cu = (e, a, t) => {
  const { vnode: l, slots: n } = e;
  let i = !0, s = ae;
  if (l.shapeFlag & 32) {
    const u = a._;
    u ? t && u === 1 ? i = !1 : Ci(n, a, t) : (i = !a.$stable, Si(a, n)), s = a;
  } else a && (wi(e, a), s = { default: 1 });
  if (i)
    for (const u in n)
      !Rl(u) && s[u] == null && delete n[u];
}, he = Ou;
function Au(e) {
  return Mu(e);
}
function Mu(e, a) {
  const t = Dt();
  t.__VUE__ = !0;
  const {
    insert: l,
    remove: n,
    patchProp: i,
    createElement: s,
    createText: u,
    createComment: r,
    setText: d,
    setElementText: f,
    parentNode: m,
    nextSibling: V,
    setScopeId: y = Ke,
    insertStaticContent: L
  } = e, F = (o, c, p, v = null, g = null, b = null, P = void 0, M = null, A = !!c.dynamicChildren) => {
    if (o === c)
      return;
    o && !ka(o, c) && (v = ot(o), Pe(o, g, b, !0), o = null), c.patchFlag === -2 && (A = !1, c.dynamicChildren = null), c.dynamicChildren && o && o.dynamicChildren && o.dynamicChildren.hasOnce && (c.dynamicChildren === ha && (c.dynamicChildren = []), c.dynamicChildren.hasOnce = !0);
    const { type: x, ref: O, shapeFlag: E } = c;
    switch (x) {
      case Ht:
        U(o, c, p, v);
        break;
      case ke:
        H(o, c, p, v);
        break;
      case ll:
        o == null && B(c, p, v, P);
        break;
      case q:
        Sa(
          o,
          c,
          p,
          v,
          g,
          b,
          P,
          M,
          A
        );
        break;
      default:
        E & 1 ? j(
          o,
          c,
          p,
          v,
          g,
          b,
          P,
          M,
          A
        ) : E & 6 ? la(
          o,
          c,
          p,
          v,
          g,
          b,
          P,
          M,
          A
        ) : (E & 64 || E & 128) && x.process(
          o,
          c,
          p,
          v,
          g,
          b,
          P,
          M,
          A,
          Ta
        );
    }
    O != null && g ? Ua(O, o && o.ref, b, c || o, !c) : O == null && o && o.ref != null && Ua(o.ref, null, b, o, !0);
  }, U = (o, c, p, v) => {
    if (o == null)
      l(
        c.el = u(c.children),
        p,
        v
      );
    else {
      const g = c.el = o.el;
      c.children !== o.children && d(g, c.children);
    }
  }, H = (o, c, p, v) => {
    o == null ? l(
      c.el = r(c.children || ""),
      p,
      v
    ) : c.el = o.el;
  }, B = (o, c, p, v) => {
    [o.el, o.anchor] = L(
      o.children,
      c,
      p,
      v,
      o.el,
      o.anchor
    );
  }, w = ({ el: o, anchor: c }, p, v) => {
    let g;
    for (; o && o !== c; )
      g = V(o), l(o, p, v), o = g;
    l(c, p, v);
  }, C = ({ el: o, anchor: c }) => {
    let p;
    for (; o && o !== c; )
      p = V(o), n(o), o = p;
    n(c);
  }, j = (o, c, p, v, g, b, P, M, A) => {
    if (c.type === "svg" ? P = "svg" : c.type === "math" && (P = "mathml"), o == null)
      Se(
        c,
        p,
        v,
        g,
        b,
        P,
        M,
        A
      );
    else {
      const x = o.el && o.el._isVueCE ? o.el : null;
      try {
        x && x._beginPatch(), _a(
          o,
          c,
          g,
          b,
          P,
          M,
          A
        );
      } finally {
        x && x._endPatch();
      }
    }
  }, Se = (o, c, p, v, g, b, P, M) => {
    let A, x;
    const { props: O, shapeFlag: E, transition: T, dirs: I } = o;
    if (A = o.el = s(
      o.type,
      b,
      O && O.is,
      O
    ), E & 8 ? f(A, o.children) : E & 16 && ve(
      o.children,
      A,
      null,
      v,
      g,
      tl(o, b),
      P,
      M
    ), I && Va(o, null, v, "created"), ce(A, o, o.scopeId, P, v), O) {
      for (const X in O)
        X !== "value" && !Ha(X) && i(A, X, null, O[X], b, v);
      "value" in O && i(A, "value", null, O.value, b), (x = O.onVnodeBeforeMount) && Ie(x, v, o);
    }
    I && Va(o, null, v, "beforeMount");
    const W = Pu(g, T);
    W ? T.beforeEnter(A) : T && !T.persisted && (A[Fu] = !0), l(A, c, p), ((x = O && O.onVnodeMounted) || W || I) && he(() => {
      try {
        x && Ie(x, v, o), W && T.enter(A), I && Va(o, null, v, "mounted");
      } finally {
      }
    }, g);
  }, ce = (o, c, p, v, g) => {
    if (p && y(o, p), v)
      for (let b = 0; b < v.length; b++)
        y(o, v[b]);
    if (g) {
      let b = g.subTree;
      if (c === b || Pi(b.type) && (b.ssContent === c || b.ssFallback === c)) {
        const P = g.vnode;
        ce(
          o,
          P,
          P.scopeId,
          P.slotScopeIds,
          g.parent
        );
      }
    }
  }, ve = (o, c, p, v, g, b, P, M, A = 0) => {
    for (let x = A; x < o.length; x++) {
      const O = o[x] = M ? Ze(o[x]) : Ne(o[x]);
      F(
        null,
        O,
        c,
        p,
        v,
        g,
        b,
        P,
        M
      );
    }
  }, _a = (o, c, p, v, g, b, P) => {
    const M = c.el = o.el;
    let { patchFlag: A, dynamicChildren: x, dirs: O } = c;
    A |= o.patchFlag & 16;
    const E = o.props || ae, T = c.props || ae;
    let I;
    if (p && pa(p, !1), (I = T.onVnodeBeforeUpdate) && Ie(I, p, c, o), O && Va(c, o, p, "beforeUpdate"), p && pa(p, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    x && (!o.dynamicChildren || o.dynamicChildren.length !== x.length) && (A = 0, P = !1, x = null), (E.innerHTML && T.innerHTML == null || E.textContent && T.textContent == null) && f(M, ""), x ? Je(
      o.dynamicChildren,
      x,
      M,
      p,
      v,
      tl(c, g),
      b
    ) : P || Z(
      o,
      c,
      M,
      null,
      p,
      v,
      tl(c, g),
      b,
      !1
    ), A > 0) {
      if (A & 16)
        da(M, E, T, p, g);
      else if (A & 2 && E.class !== T.class && i(M, "class", null, T.class, g), A & 4 && i(M, "style", E.style, T.style, g), A & 8) {
        const W = c.dynamicProps;
        for (let X = 0; X < W.length; X++) {
          const Y = W[X], se = E[Y], re = T[Y];
          (re !== se || Y === "value") && i(M, Y, se, re, g, p);
        }
      }
      A & 1 && o.children !== c.children && f(M, c.children);
    } else !P && x == null && da(M, E, T, p, g);
    ((I = T.onVnodeUpdated) || O) && he(() => {
      I && Ie(I, p, c, o), O && Va(c, o, p, "updated");
    }, v);
  }, Je = (o, c, p, v, g, b, P) => {
    for (let M = 0; M < c.length; M++) {
      const A = o[M], x = c[M], O = A.el || qa(A), E = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        O && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (A.type === q || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !ka(A, x) || // - In the case of a component, it could contain anything.
        A.shapeFlag & 198) ? m(O) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          p
        )
      );
      F(
        A,
        x,
        E,
        null,
        v,
        g,
        b,
        P,
        !0
      );
    }
  }, da = (o, c, p, v, g) => {
    if (c !== p) {
      if (c !== ae)
        for (const b in c)
          !Ha(b) && !(b in p) && i(
            o,
            b,
            c[b],
            null,
            g,
            v
          );
      for (const b in p) {
        if (Ha(b)) continue;
        const P = p[b], M = c[b];
        P !== M && b !== "value" && i(o, b, M, P, g, v);
      }
      "value" in p && i(o, "value", c.value, p.value, g);
    }
  }, Sa = (o, c, p, v, g, b, P, M, A) => {
    const x = c.el = o ? o.el : u(""), O = c.anchor = o ? o.anchor : u("");
    let { patchFlag: E, dynamicChildren: T, slotScopeIds: I } = c;
    I && (M = M ? M.concat(I) : I), o == null ? (l(x, p, v), l(O, p, v), ve(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      c.children || [],
      p,
      O,
      g,
      b,
      P,
      M,
      A
    )) : E > 0 && E & 64 && T && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    o.dynamicChildren && o.dynamicChildren.length === T.length ? (Je(
      o.dynamicChildren,
      T,
      p,
      g,
      b,
      P,
      M
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (c.key != null || g && c === g.subTree) && Ai(
      o,
      c,
      !0
      /* shallow */
    )) : Z(
      o,
      c,
      p,
      O,
      g,
      b,
      P,
      M,
      A
    );
  }, la = (o, c, p, v, g, b, P, M, A) => {
    c.slotScopeIds = M, o == null ? c.shapeFlag & 512 ? g.ctx.activate(
      c,
      p,
      v,
      P,
      A
    ) : Wt(
      c,
      p,
      v,
      g,
      b,
      P,
      A
    ) : Bl(o, c, A);
  }, Wt = (o, c, p, v, g, b, P) => {
    const M = o.component = Iu(
      o,
      v,
      g
    );
    if (kl(o) && (M.ctx.renderer = Ta), Bu(M, !1, P), M.asyncDep) {
      if (g && g.registerDep(
        M,
        pe,
        P,
        b
      ), !o.el) {
        const A = M.subTree = $(ke);
        H(null, A, c, p), o.placeholder = A.el;
      }
    } else
      pe(
        M,
        o,
        c,
        p,
        g,
        b,
        P
      );
  }, Bl = (o, c, p) => {
    const v = c.component = o.component;
    if (xu(o, c, p))
      if (v.asyncDep && !v.asyncResolved) {
        c.el = o.el, c.placeholder = o.placeholder, te(v, c, p);
        return;
      } else
        v.next = c, v.update();
    else
      c.el = o.el, c.placeholder = o.placeholder, v.vnode = c;
  }, pe = (o, c, p, v, g, b, P) => {
    const M = () => {
      if (o.isMounted) {
        let { next: E, bu: T, u: I, parent: W, vnode: X } = o;
        {
          const Re = Mi(o);
          if (Re) {
            E && (E.el = X.el, te(o, E, P)), Re.asyncDep.then(() => {
              const Ye = () => {
                o.job.flags & 8 || (g && g.pendingBranch ? he(Ye, g) : x());
              };
              Ye.flags = 48, he(Ye, g);
            });
            return;
          }
        }
        let Y = E, se;
        pa(o, !1), E ? (E.el = X.el, te(o, E, P)) : E = X, T && Gt(T), (se = E.props && E.props.onVnodeBeforeUpdate) && Ie(se, W, E, X), pa(o, !0);
        const re = un(o), Ee = o.subTree;
        o.subTree = re, F(
          Ee,
          re,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          m(
            Ee.el || qa(Ee)
          ),
          // anchor may have changed if it's in a fragment
          ot(Ee),
          o,
          g,
          b
        ), E.el = re.el, Y === null && bu(o, re.el), I && he(I, g), (se = E.props && E.props.onVnodeUpdated) && he(
          () => Ie(se, W, E, X),
          g
        );
      } else {
        let E;
        const { el: T, props: I } = c, { bm: W, m: X, parent: Y, root: se, type: re } = o, Ee = Ga(c);
        pa(o, !1), W && Gt(W), !Ee && (E = I && I.onVnodeBeforeMount) && Ie(E, Y, c), pa(o, !0);
        {
          se.ce && se.ce._hasShadowRoot() && se.ce._injectChildStyle(
            re,
            o.parent ? o.parent.type : void 0
          );
          const Re = o.subTree = un(o);
          F(
            null,
            Re,
            p,
            v,
            o,
            g,
            b
          ), c.el = Re.el;
        }
        if (X && he(X, g), !Ee && (E = I && I.onVnodeMounted)) {
          const Re = c;
          he(
            () => Ie(E, Y, Re),
            g
          );
        }
        (c.shapeFlag & 256 || Y && Ga(Y.vnode) && Y.vnode.shapeFlag & 256) && o.a && he(o.a, g), o.isMounted = !0, c = p = v = null;
      }
    };
    o.scope.on();
    const A = o.effect = new Bn(M);
    o.scope.off();
    const x = o.update = A.run.bind(A), O = o.job = A.runIfDirty.bind(A);
    O.i = o, O.id = o.uid, A.scheduler = () => Dl(O), pa(o, !0), x();
  }, te = (o, c, p) => {
    c.component = o;
    const v = o.vnode.props;
    o.vnode = c, o.next = null, yu(o, c.props, v, p), Cu(o, c.children, p), Ge(), li(o), ze();
  }, Z = (o, c, p, v, g, b, P, M, A = !1) => {
    const x = o && o.children, O = o ? o.shapeFlag : 0, E = c.children, { patchFlag: T, shapeFlag: I } = c;
    if (T > 0) {
      if (T & 128) {
        rt(
          x,
          E,
          p,
          v,
          g,
          b,
          P,
          M,
          A
        );
        return;
      } else if (T & 256) {
        ca(
          x,
          E,
          p,
          v,
          g,
          b,
          P,
          M,
          A
        );
        return;
      }
    }
    I & 8 ? (O & 16 && Oa(x, g, b), E !== x && f(p, E)) : O & 16 ? I & 16 ? rt(
      x,
      E,
      p,
      v,
      g,
      b,
      P,
      M,
      A
    ) : Oa(x, g, b, !0) : (O & 8 && f(p, ""), I & 16 && ve(
      E,
      p,
      v,
      g,
      b,
      P,
      M,
      A
    ));
  }, ca = (o, c, p, v, g, b, P, M, A) => {
    o = o || ha, c = c || ha;
    const x = o.length, O = c.length, E = Math.min(x, O);
    let T;
    for (T = 0; T < E; T++) {
      const I = c[T] = A ? Ze(c[T]) : Ne(c[T]);
      F(
        o[T],
        I,
        p,
        null,
        g,
        b,
        P,
        M,
        A
      );
    }
    x > O ? Oa(
      o,
      g,
      b,
      !0,
      !1,
      E
    ) : ve(
      c,
      p,
      v,
      g,
      b,
      P,
      M,
      A,
      E
    );
  }, rt = (o, c, p, v, g, b, P, M, A) => {
    let x = 0;
    const O = c.length;
    let E = o.length - 1, T = O - 1;
    for (; x <= E && x <= T; ) {
      const I = o[x], W = c[x] = A ? Ze(c[x]) : Ne(c[x]);
      if (ka(I, W))
        F(
          I,
          W,
          p,
          null,
          g,
          b,
          P,
          M,
          A
        );
      else
        break;
      x++;
    }
    for (; x <= E && x <= T; ) {
      const I = o[E], W = c[T] = A ? Ze(c[T]) : Ne(c[T]);
      if (ka(I, W))
        F(
          I,
          W,
          p,
          null,
          g,
          b,
          P,
          M,
          A
        );
      else
        break;
      E--, T--;
    }
    if (x > E) {
      if (x <= T) {
        const I = T + 1, W = I < O ? c[I].el : v;
        for (; x <= T; )
          F(
            null,
            c[x] = A ? Ze(c[x]) : Ne(c[x]),
            p,
            W,
            g,
            b,
            P,
            M,
            A
          ), x++;
      }
    } else if (x > T)
      for (; x <= E; )
        Pe(o[x], g, b, !0), x++;
    else {
      const I = x, W = x, X = /* @__PURE__ */ new Map();
      for (x = W; x <= T; x++) {
        const ye = c[x] = A ? Ze(c[x]) : Ne(c[x]);
        ye.key != null && X.set(ye.key, x);
      }
      let Y, se = 0;
      const re = T - W + 1;
      let Ee = !1, Re = 0;
      const Ye = new Array(re);
      for (x = 0; x < re; x++) Ye[x] = 0;
      for (x = I; x <= E; x++) {
        const ye = o[x];
        if (se >= re) {
          Pe(ye, g, b, !0);
          continue;
        }
        let Le;
        if (ye.key != null)
          Le = X.get(ye.key);
        else
          for (Y = W; Y <= T; Y++)
            if (Ye[Y - W] === 0 && ka(ye, c[Y])) {
              Le = Y;
              break;
            }
        Le === void 0 ? Pe(ye, g, b, !0) : (Ye[Le - W] = x + 1, Le >= Re ? Re = Le : Ee = !0, F(
          ye,
          c[Le],
          p,
          null,
          g,
          b,
          P,
          M,
          A
        ), se++);
      }
      const Wl = Ee ? Eu(Ye) : ha;
      for (Y = Wl.length - 1, x = re - 1; x >= 0; x--) {
        const ye = W + x, Le = c[ye], Kl = c[ye + 1], Ul = ye + 1 < O ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Kl.el || qa(Kl)
        ) : v;
        Ye[x] === 0 ? F(
          null,
          Le,
          p,
          Ul,
          g,
          b,
          P,
          M,
          A
        ) : Ee && (Y < 0 || x !== Wl[Y] ? ma(Le, p, Ul, 2) : Y--);
      }
    }
  }, ma = (o, c, p, v, g = null) => {
    const { el: b, type: P, transition: M, children: A, shapeFlag: x } = o;
    if (x & 6) {
      ma(o.component.subTree, c, p, v);
      return;
    }
    if (x & 128) {
      o.suspense.move(c, p, v);
      return;
    }
    if (x & 64) {
      P.move(o, c, p, Ta);
      return;
    }
    if (P === q) {
      l(b, c, p);
      for (let E = 0; E < A.length; E++)
        ma(A[E], c, p, v);
      l(o.anchor, c, p);
      return;
    }
    if (P === ll) {
      w(o, c, p);
      return;
    }
    if (v !== 2 && x & 1 && M)
      if (v === 0)
        M.persisted && !b[el] ? l(b, c, p) : (M.beforeEnter(b), l(b, c, p), he(() => M.enter(b), g));
      else {
        const { leave: E, delayLeave: T, afterLeave: I } = M, W = () => {
          o.ctx.isUnmounted ? n(b) : l(b, c, p);
        }, X = () => {
          const Y = b._isLeaving || !!b[el];
          b._isLeaving && b[el](
            !0
            /* cancelled */
          ), M.persisted && !Y ? W() : E(b, () => {
            W(), I && I();
          });
        };
        T ? T(b, W, X) : X();
      }
    else
      l(b, c, p);
  }, Pe = (o, c, p, v = !1, g = !1) => {
    const {
      type: b,
      props: P,
      ref: M,
      children: A,
      dynamicChildren: x,
      shapeFlag: O,
      patchFlag: E,
      dirs: T,
      cacheIndex: I,
      memo: W
    } = o;
    if ((E === -2 || x && x.hasOnce) && (g = !1), M != null && (Ge(), Ua(M, null, p, o, !0), ze()), I != null && (!o.ctx || o.ctx === c) && (c.renderCache[I] = void 0), O & 256 && c.ctx.deactivate(o))
      return;
    const X = O & 1 && T, Y = !Ga(o);
    let se;
    if (Y && (se = P && P.onVnodeBeforeUnmount) && Ie(se, c, o), O & 6)
      Wi(o.component, p, v);
    else {
      if (O & 128) {
        o.suspense.unmount(p, v);
        return;
      }
      X && Va(o, null, c, "beforeUnmount"), O & 64 ? o.type.remove(
        o,
        c,
        p,
        Ta,
        v
      ) : x && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !x.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (b !== q || E > 0 && E & 64) ? Oa(
        x,
        c,
        p,
        !1,
        !0
      ) : (b === q && E & 384 || !g && O & 16) && Oa(A, c, p), v && Nl(o);
    }
    const re = W != null && I == null;
    (Y && (se = P && P.onVnodeUnmounted) || X || re) && he(() => {
      se && Ie(se, c, o), X && Va(o, null, c, "unmounted"), re && (o.el = null);
    }, p);
  }, Nl = (o) => {
    const { type: c, el: p, anchor: v, transition: g } = o, b = c === q;
    if (b && !g) {
      Hl(p, v);
      return;
    }
    if (c === ll) {
      C(o), g && !g.persisted && g.afterLeave && g.afterLeave();
      return;
    }
    const P = b ? gl(o) : o, M = () => {
      b ? m(p) && Hl(p, v) : n(p), g && !g.persisted && g.afterLeave && g.afterLeave();
    };
    if (P && P.shapeFlag & 1 && g && !g.persisted) {
      const { leave: A, delayLeave: x } = g, O = P.el, E = () => A(O, M);
      x ? x(O, M, E) : E();
    } else
      M();
  }, Hl = (o, c) => {
    let p;
    for (; o !== c; )
      p = V(o), n(o), o = p;
    n(c);
  }, Wi = (o, c, p) => {
    const { bum: v, scope: g, job: b, subTree: P, um: M, m: A, a: x } = o;
    fn(A), fn(x), v && Gt(v), g.stop(), b ? (b.flags |= 8, Pe(P, o, c, p)) : P && (P.transition = o.vnode.transition, Pe(P, o, c, p)), M && he(M, c);
    const O = () => {
      o.isUnmounted = !0;
    };
    O.flags = 16, he(O, c);
  }, Oa = (o, c, p, v = !1, g = !1, b = 0) => {
    for (let P = b; P < o.length; P++)
      Pe(o[P], c, p, v, g);
  }, ot = (o) => {
    if (o.shapeFlag & 6)
      return ot(o.component.subTree);
    if (o.shapeFlag & 128)
      return o.suspense.next();
    const c = V(o.anchor || o.el), p = c && c[Ws];
    return p ? V(p) : c;
  }, jl = (o, c, p) => {
    const v = o && c._vnode ? void 0 : o && o.component ? o.component.uid : Lu();
    Is(() => {
      o == null ? c._vnode && Pe(c._vnode, null, null, !0) : F(
        c._vnode || null,
        o,
        c,
        null,
        null,
        null,
        p
      ), c._vnode = o;
    }, v);
  }, Ta = {
    p: F,
    um: Pe,
    m: ma,
    r: Nl,
    mt: Wt,
    mc: ve,
    pc: Z,
    pbc: Je,
    n: ot,
    o: e
  };
  return {
    render: jl,
    hydrate: void 0,
    createApp: cu(jl)
  };
}
function tl({ type: e, props: a }, t) {
  return t === "svg" && e === "foreignObject" || t === "mathml" && e === "annotation-xml" && a && a.encoding && a.encoding.includes("html") ? void 0 : t;
}
function pa({ effect: e, job: a }, t) {
  t ? (e.flags |= 32, a.flags |= 4) : (e.flags &= -33, a.flags &= -5);
}
function Pu(e, a) {
  return (!e || e && !e.pendingBranch) && a && !a.persisted;
}
function Ai(e, a, t = !1) {
  const l = e.children, n = a.children;
  if (R(l) && R(n))
    for (let i = 0; i < l.length; i++) {
      const s = l[i];
      let u = n[i];
      u.shapeFlag & 1 && !u.dynamicChildren && ((u.patchFlag <= 0 || u.patchFlag === 32) && (u = n[i] = Ze(n[i]), u.el = s.el), !t && u.patchFlag !== -2 && Ai(s, u)), u.type === Ht && (u.patchFlag === -1 && (u = n[i] = Ze(u)), u.el = s.el), u.type === ke && !u.el && (u.el = s.el);
    }
}
function Eu(e) {
  const a = e.slice(), t = [0];
  let l, n, i, s, u;
  const r = e.length;
  for (l = 0; l < r; l++) {
    const d = e[l];
    if (d !== 0) {
      if (n = t[t.length - 1], e[n] < d) {
        a[l] = n, t.push(l);
        continue;
      }
      for (i = 0, s = t.length - 1; i < s; )
        u = i + s >> 1, e[t[u]] < d ? i = u + 1 : s = u;
      d < e[t[i]] && (i > 0 && (a[l] = t[i - 1]), t[i] = l);
    }
  }
  for (i = t.length, s = t[i - 1]; i-- > 0; )
    t[i] = s, s = a[s];
  return t;
}
function Mi(e) {
  const a = e.subTree.component;
  if (a)
    return a.asyncDep && !a.asyncResolved ? a : Mi(a);
}
function fn(e) {
  if (e)
    for (let a = 0; a < e.length; a++)
      e[a].flags |= 8;
}
function qa(e) {
  if (e.placeholder)
    return e.placeholder;
  const a = e.component;
  if (a)
    return qa(a.subTree);
  const t = e.suspense;
  return t && t.activeBranch ? qa(t.activeBranch) : null;
}
const Pi = (e) => e.__isSuspense, Fu = /* @__PURE__ */ Symbol("_deferredEnter");
function Ou(e, a) {
  a && a.pendingBranch ? R(e) ? a.effects.push(...e) : a.effects.push(e) : Ls(e);
}
const q = /* @__PURE__ */ Symbol.for("v-fgt"), Ht = /* @__PURE__ */ Symbol.for("v-txt"), ke = /* @__PURE__ */ Symbol.for("v-cmt"), ll = /* @__PURE__ */ Symbol.for("v-stc"), ba = [];
let _e = null;
function D(e = !1) {
  ba.push(_e = e ? null : []);
}
function Ei() {
  ba.pop(), _e = ba[ba.length - 1] || null;
}
let et = 1;
function At(e, a = !1) {
  et += e, e < 0 && _e && a && (_e.hasOnce = !0);
}
function Fi(e) {
  return e.dynamicChildren = et > 0 ? _e || ha : null, Ei(), et > 0 && _e && _e.push(e), e;
}
function k(e, a, t, l, n, i) {
  return Fi(
    S(
      e,
      a,
      t,
      l,
      n,
      i,
      !0
    )
  );
}
function at(e, a, t, l, n) {
  return Fi(
    $(
      e,
      a,
      t,
      l,
      n,
      !0
    )
  );
}
function tt(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function ka(e, a) {
  return e.type === a.type && e.key === a.key;
}
const Oi = ({ key: e }) => e ?? null, gt = ({
  ref: e,
  ref_key: a,
  ref_for: t
}) => (typeof e == "number" && (e = "" + e), e != null ? ne(e) || /* @__PURE__ */ Ve(e) || N(e) ? { i: We, r: e, k: a, f: !!t } : e : null);
function S(e, a = null, t = null, l = 0, n = null, i = e === q ? 0 : 1, s = !1, u = !1) {
  const r = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: a,
    key: a && Oi(a),
    ref: a && gt(a),
    scopeId: si,
    slotScopeIds: null,
    children: t,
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
    shapeFlag: i,
    patchFlag: l,
    dynamicProps: n,
    dynamicChildren: null,
    appContext: null,
    ctx: We
  };
  return u ? (Mt(r, t), i & 128 && e.normalize(r)) : t && (r.shapeFlag |= ne(t) ? 8 : 16), et > 0 && // avoid a block node from tracking itself
  !s && // has current parent block
  _e && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (r.patchFlag > 0 || i & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  r.patchFlag !== 32 && _e.push(r), r;
}
const $ = Tu;
function Tu(e, a = null, t = null, l = 0, n = null, i = !1) {
  if ((!e || e === nu) && (e = ke), tt(e)) {
    const u = Ea(
      e,
      a,
      !0
      /* mergeRef: true */
    );
    return t && Mt(u, t), et > 0 && !i && _e && (u.shapeFlag & 6 ? _e[_e.indexOf(e)] = u : _e.push(u)), u.patchFlag = -2, u;
  }
  if (Wu(e) && (e = e.__vccOpts), a) {
    a = Du(a);
    let { class: u, style: r } = a;
    u && !ne(u) && (a.class = va(u)), J(r) && (/* @__PURE__ */ Tl(r) && !R(r) && (r = ue({}, r)), a.style = kt(r));
  }
  const s = ne(e) ? 1 : Pi(e) ? 128 : Bt(e) ? 64 : J(e) ? 4 : N(e) ? 2 : 0;
  return S(
    e,
    a,
    t,
    l,
    n,
    s,
    i,
    !0
  );
}
function Du(e) {
  return e ? /* @__PURE__ */ Tl(e) ? ue({}, e) : vi(e) ? ue({}, e[Li] || e) : e : null;
}
function Ea(e, a, t = !1, l = !1) {
  const { props: n, ref: i, patchFlag: s, children: u, transition: r } = e, d = a ? ku(n || {}, a) : n, f = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: d,
    key: d && Oi(d),
    ref: a && a.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      t && i ? R(i) ? i.concat(gt(a)) : [i, gt(a)] : gt(a)
    ) : i,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: u,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: a && e.type !== q ? s === -1 ? 16 : s | 16 : s,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: r,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && Ea(e.ssContent),
    ssFallback: e.ssFallback && Ea(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return r && l && Ka(
    f,
    r.clone(f)
  ), f;
}
function Ti(e = " ", a = 0) {
  return $(Ht, null, e, a);
}
function lt(e = "", a = !1) {
  return a ? (D(), at(ke, null, e)) : $(ke, null, e);
}
function Ne(e) {
  return e == null || typeof e == "boolean" ? $(ke) : R(e) ? $(
    q,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : tt(e) ? Ze(e) : $(Ht, null, String(e));
}
function Ze(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Ea(e);
}
function Mt(e, a) {
  let t = 0;
  const { shapeFlag: l } = e;
  if (a == null)
    a = null;
  else if (R(a))
    t = 16;
  else if (typeof a == "object")
    if (l & 65) {
      const n = a.default;
      n && (n._c && (n._d = !1), Mt(e, n()), n._c && (n._d = !0));
      return;
    } else {
      t = 32;
      const n = a._;
      !n && !vi(a) ? a._ctx = We : n === 3 && We && (We.slots._ === 1 ? a._ = 1 : (a._ = 2, e.patchFlag |= 1024));
    }
  else if (N(a)) {
    if (l & 65) {
      Mt(e, { default: a });
      return;
    }
    a = { default: a, _ctx: We }, t = 32;
  } else
    a = String(a), l & 64 ? (t = 16, a = [Ti(a)]) : t = 8;
  e.children = a, e.shapeFlag |= t;
}
function ku(...e) {
  const a = {};
  for (let t = 0; t < e.length; t++) {
    const l = e[t];
    for (const n in l)
      if (n === "class")
        a.class !== l.class && (a.class = va([a.class, l.class]));
      else if (n === "style")
        a.style = kt([a.style, l.style]);
      else if (Ft(n)) {
        const i = a[n], s = l[n];
        s && i !== s && !(R(i) && i.includes(s)) ? a[n] = i ? [].concat(i, s) : s : s == null && i == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Ot(n) && (a[n] = s);
      } else n !== "" && (a[n] = l[n]);
  }
  return a;
}
function Ie(e, a, t, l = null) {
  De(e, a, 7, [
    t,
    l
  ]);
}
const Ru = /* @__PURE__ */ Vi();
let Di = 0;
function Lu() {
  return Di;
}
function Iu(e, a, t) {
  const l = e.type, n = (a ? a.appContext : e.appContext) || Ru, i = {
    uid: Di++,
    vnode: e,
    type: l,
    parent: a,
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
    scope: new ss(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: a ? a.provides : Object.create(n.provides),
    ids: a ? a.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: _i(l, n),
    emitsOptions: pi(l, n),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: ae,
    // inheritAttrs
    inheritAttrs: l.inheritAttrs,
    // state
    ctx: ae,
    data: ae,
    props: ae,
    attrs: ae,
    slots: ae,
    refs: ae,
    setupState: ae,
    setupContext: null,
    // suspense related
    suspense: t,
    suspenseId: t ? t.pendingId : 0,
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
  return i.ctx = { _: i }, i.root = a ? a.root : i, i.emit = Vu.bind(null, i), e.ce && e.ce(i), i;
}
let be = null;
const $u = () => be || We;
let Pt, nt;
{
  const e = Dt(), a = (t, l) => {
    let n;
    return (n = e[t]) || (n = e[t] = []), n.push(l), (i) => {
      n.length > 1 ? n.forEach((s) => s(i)) : n[0](i);
    };
  };
  Pt = a(
    "__VUE_INSTANCE_SETTERS__",
    (t) => be = t
  ), nt = a(
    "__VUE_SSR_SETTERS__",
    (t) => it = t
  );
}
const ut = (e) => {
  const a = be;
  return Pt(e), e.scope.on(), () => {
    e.scope.off(), Pt(a);
  };
}, dn = () => {
  be && be.scope.off(), Pt(null);
};
function ki(e) {
  return e.vnode.shapeFlag & 4;
}
let it = !1;
function Bu(e, a = !1, t = !1) {
  a && nt(a);
  const { props: l, children: n } = e.vnode, i = ki(e);
  vu(e, l, i, a), wu(e, n, t || a);
  const s = i ? Nu(e, a) : void 0;
  return a && nt(!1), s;
}
function Nu(e, a) {
  const t = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, iu);
  const { setup: l } = t;
  if (l) {
    Ge();
    const n = e.setupContext = l.length > 1 ? ju(e) : null, i = ut(e), s = st(
      l,
      e,
      0,
      [
        e.props,
        n
      ]
    ), u = On(s);
    if (ze(), i(), (u || e.sp) && !Ga(e) && fi(e), u) {
      if (s.then(dn, dn), a)
        return s.then((r) => {
          nt(!0);
          try {
            cn(e, r, a);
          } finally {
            nt(!1);
          }
        }).catch((r) => {
          $t(r, e, 0, void 0, !0), e.ssrRender = (d, f) => f("<!---->");
        });
      e.asyncDep = s;
    } else
      cn(e, s);
  } else
    Ri(e);
}
function cn(e, a, t) {
  N(a) ? e.type.__ssrInlineRender ? e.ssrRender = a : e.render = a : J(a) && (e.setupState = ei(a)), Ri(e);
}
function Ri(e, a, t) {
  const l = e.type;
  e.render || (e.render = l.render || Ke);
  {
    const n = ut(e);
    Ge();
    try {
      su(e);
    } finally {
      ze(), n();
    }
  }
}
const Li = /* @__PURE__ */ Symbol(), Hu = {
  get(e, a) {
    return me(e, "get", ""), a === Li ? e : e[a];
  }
};
function ju(e) {
  const a = (t) => {
    e.exposed = t || {};
  };
  return {
    attrs: new Proxy(e.attrs, Hu),
    slots: e.slots,
    emit: e.emit,
    expose: a
  };
}
function Il(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(ei(Cs(e.exposed)), {
    get(a, t) {
      if (t in a)
        return a[t];
      if (t in za)
        return za[t](e);
    },
    has(a, t) {
      return t in a || t in za;
    }
  })) : e.proxy;
}
function Wu(e) {
  return N(e) && "__vccOpts" in e;
}
const le = (e, a) => /* @__PURE__ */ Fs(e, a, it);
function Ku(e, a, t) {
  try {
    At(-1);
    const l = arguments.length;
    return l === 2 ? J(a) && !R(a) ? tt(a) ? $(e, null, [a]) : $(e, a) : $(e, null, a) : (l > 3 ? t = Array.prototype.slice.call(arguments, 2) : l === 3 && tt(t) && (t = [t]), $(e, a, t));
  } finally {
    At(1);
  }
}
const Uu = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let yl;
const mn = typeof window < "u" && window.trustedTypes;
if (mn)
  try {
    yl = /* @__PURE__ */ mn.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Ii = yl ? (e) => yl.createHTML(e) : (e) => e, Gu = "http://www.w3.org/2000/svg", zu = "http://www.w3.org/1998/Math/MathML", Qe = typeof document < "u" ? document : null, Vn = Qe && /* @__PURE__ */ Qe.createElement("template"), qu = {
  insert: (e, a, t) => {
    a.insertBefore(e, t || null);
  },
  remove: (e) => {
    const a = e.parentNode;
    a && a.removeChild(e);
  },
  createElement: (e, a, t, l) => {
    const n = a === "svg" ? Qe.createElementNS(Gu, e) : a === "mathml" ? Qe.createElementNS(zu, e) : t ? Qe.createElement(e, { is: t }) : Qe.createElement(e);
    return e === "select" && l && l.multiple != null && n.setAttribute("multiple", l.multiple), n;
  },
  createText: (e) => Qe.createTextNode(e),
  createComment: (e) => Qe.createComment(e),
  setText: (e, a) => {
    e.nodeValue = a;
  },
  setElementText: (e, a) => {
    e.textContent = a;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => Qe.querySelector(e),
  setScopeId(e, a) {
    e.setAttribute(a, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, a, t, l, n, i) {
    const s = t ? t.previousSibling : a.lastChild;
    if (n && (n === i || n.nextSibling))
      for (; a.insertBefore(n.cloneNode(!0), t), !(n === i || !(n = n.nextSibling)); )
        ;
    else {
      Vn.innerHTML = Ii(
        l === "svg" ? `<svg>${e}</svg>` : l === "mathml" ? `<math>${e}</math>` : e
      );
      const u = Vn.content;
      if (l === "svg" || l === "mathml") {
        const r = u.firstChild;
        for (; r.firstChild; )
          u.appendChild(r.firstChild);
        u.removeChild(r);
      }
      a.insertBefore(u, t);
    }
    return [
      // first
      s ? s.nextSibling : a.firstChild,
      // last
      t ? t.previousSibling : a.lastChild
    ];
  }
}, Ju = /* @__PURE__ */ Symbol("_vtc");
function Yu(e, a, t) {
  const l = e[Ju];
  l && (a = (a ? [a, ...l] : [...l]).join(" ")), a == null ? e.removeAttribute("class") : t ? e.setAttribute("class", a) : e.className = a;
}
const pn = /* @__PURE__ */ Symbol("_vod"), Xu = /* @__PURE__ */ Symbol("_vsh"), Qu = /* @__PURE__ */ Symbol(""), Zu = /(?:^|;)\s*display\s*:/;
function er(e, a, t) {
  const l = e.style, n = ne(t);
  let i = !1;
  if (t && !n) {
    if (a)
      if (ne(a))
        for (const s of a.split(";")) {
          const u = s.slice(0, s.indexOf(":")).trim();
          t[u] == null && Ba(l, u, "");
        }
      else
        for (const s in a)
          t[s] == null && Ba(l, s, "");
    for (const s in t) {
      s === "display" && (i = !0);
      const u = t[s];
      u != null ? tr(
        e,
        s,
        !ne(a) && a ? a[s] : void 0,
        u
      ) || Ba(l, s, u) : Ba(l, s, "");
    }
  } else if (n) {
    if (a !== t) {
      const s = l[Qu];
      s && (t += ";" + s), l.cssText = t, i = Zu.test(t);
    }
  } else a && e.removeAttribute("style");
  pn in e && ((!n || a !== t) && (e[pn] = i ? l.display : ""), e[Xu] && (l.display = "none"));
}
const mt = /\s*!important$/;
function Ba(e, a, t) {
  if (R(t))
    t.forEach((l) => Ba(e, a, l));
  else if (t == null && (t = ""), a.startsWith("--"))
    mt.test(t) ? e.setProperty(a, t.replace(mt, ""), "important") : e.setProperty(a, t);
  else {
    const l = ar(e, a);
    mt.test(t) ? e.setProperty(
      ya(l),
      t.replace(mt, ""),
      "important"
    ) : e[l] = t;
  }
}
const gn = ["Webkit", "Moz", "ms"], nl = {};
function ar(e, a) {
  const t = nl[a];
  if (t)
    return t;
  let l = Oe(a);
  if (l !== "filter" && l in e)
    return nl[a] = l;
  l = kn(l);
  for (let n = 0; n < gn.length; n++) {
    const i = gn[n] + l;
    if (i in e)
      return nl[a] = i;
  }
  return a;
}
function tr(e, a, t, l) {
  return e.tagName === "TEXTAREA" && (a === "width" || a === "height") && ne(l) && t === l;
}
const hn = "http://www.w3.org/1999/xlink";
function xn(e, a, t, l, n, i = ls(a)) {
  l && a.startsWith("xlink:") ? t == null ? e.removeAttributeNS(hn, a.slice(6, a.length)) : e.setAttributeNS(hn, a, t) : t == null || i && !Ln(t) ? e.removeAttribute(a) : e.setAttribute(
    a,
    i ? "" : Ue(t) ? String(t) : t
  );
}
function bn(e, a, t, l, n) {
  if (a === "innerHTML" || a === "textContent") {
    t != null && (e[a] = a === "innerHTML" ? Ii(t) : t);
    return;
  }
  const i = e.tagName;
  if (a === "value" && i !== "PROGRESS" && // custom elements may use _value internally
  !i.includes("-")) {
    const u = i === "OPTION" ? e.getAttribute("value") || "" : e.value, r = t == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(t);
    (u !== r || !("_value" in e)) && (e.value = r), t == null && e.removeAttribute(a), e._value = t;
    return;
  }
  let s = !1;
  if (t === "" || t == null) {
    const u = typeof e[a];
    u === "boolean" ? t = Ln(t) : t == null && u === "string" ? (t = "", s = !0) : u === "number" && (t = 0, s = !0);
  }
  try {
    e[a] = t;
  } catch {
  }
  s && e.removeAttribute(n || a);
}
function lr(e, a, t, l) {
  e.addEventListener(a, t, l);
}
function nr(e, a, t, l) {
  e.removeEventListener(a, t, l);
}
const vn = /* @__PURE__ */ Symbol("_vei");
function ir(e, a, t, l, n = null) {
  const i = e[vn] || (e[vn] = {}), s = i[a];
  if (l && s)
    s.value = l;
  else {
    const [u, r] = rr(a);
    if (l) {
      const d = i[a] = dr(
        l,
        n
      );
      lr(e, u, d, r);
    } else s && (nr(e, u, s, r), i[a] = void 0);
  }
}
const sr = /(Once|Passive|Capture)$/, ur = /^on:?(?:Once|Passive|Capture)$/;
function rr(e) {
  let a, t;
  for (; (t = e.match(sr)) && !ur.test(e); )
    a || (a = {}), e = e.slice(0, e.length - t[1].length), a[t[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : ya(e.slice(2)), a];
}
let il = 0;
const or = /* @__PURE__ */ Promise.resolve(), fr = () => il || (or.then(() => il = 0), il = Date.now());
function dr(e, a) {
  const t = (l) => {
    if (!l._vts)
      l._vts = Date.now();
    else if (l._vts <= t.attached)
      return;
    const n = t.value;
    if (R(n)) {
      const i = l.stopImmediatePropagation;
      l.stopImmediatePropagation = () => {
        i.call(l), l._stopped = !0;
      };
      const s = n.slice(), u = [l];
      for (let r = 0; r < s.length && !l._stopped; r++) {
        const d = s[r];
        d && De(
          d,
          a,
          5,
          u
        );
      }
    } else
      De(
        n,
        a,
        5,
        [l]
      );
  };
  return t.value = e, t.attached = fr(), t;
}
const yn = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, cr = (e, a, t, l, n, i) => {
  const s = n === "svg";
  a === "class" ? Yu(e, l, s) : a === "style" ? er(e, t, l) : Ft(a) ? Ot(a) || ir(e, a, t, l, i) : (a[0] === "." ? (a = a.slice(1), !0) : a[0] === "^" ? (a = a.slice(1), !1) : mr(e, a, l, s)) ? (bn(e, a, l), !e.tagName.includes("-") && (a === "value" || a === "checked" || a === "selected") && xn(e, a, l, s, i, a !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Vr(e, a) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(a) || !ne(l))) ? bn(e, Oe(a), l, i, a) : (a === "true-value" ? e._trueValue = l : a === "false-value" && (e._falseValue = l), xn(e, a, l, s));
};
function mr(e, a, t, l) {
  if (l)
    return !!(a === "innerHTML" || a === "textContent" || a in e && yn(a) && N(t));
  if (a === "spellcheck" || a === "draggable" || a === "translate" || a === "autocorrect" || a === "sandbox" && e.tagName === "IFRAME" || a === "form" || a === "list" && e.tagName === "INPUT" || a === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (a === "width" || a === "height") {
    const n = e.tagName;
    if (n === "IMG" || n === "VIDEO" || n === "CANVAS" || n === "SOURCE")
      return !1;
  }
  return yn(a) && ne(t) ? !1 : a in e;
}
function Vr(e, a) {
  const t = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!t)
    return !1;
  const l = Oe(a);
  return Array.isArray(t) ? t.some((n) => Oe(n) === l) : Object.keys(t).some((n) => Oe(n) === l);
}
const pr = /* @__PURE__ */ ue({ patchProp: cr }, qu);
let _n;
function gr() {
  return _n || (_n = Au(pr));
}
const hr = ((...e) => {
  const a = gr().createApp(...e), { mount: t } = a;
  return a.mount = (l) => {
    const n = br(l);
    if (!n) return;
    const i = a._component;
    !N(i) && !i.render && !i.template && (i.template = n.innerHTML), n.nodeType === 1 && (n.textContent = "");
    const s = t(n, !1, xr(n));
    return n instanceof Element && (n.removeAttribute("v-cloak"), n.setAttribute("data-v-app", "")), s;
  }, a;
});
function xr(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function br(e) {
  return ne(e) ? document.querySelector(e) : e;
}
const vr = ':host{--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--accent-ink: #1a1203;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;--sans: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;--mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;display:block;color:var(--fg);font:11px/1.35 var(--sans)}@media(prefers-color-scheme:dark){:host{--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--accent-ink: #1a1203;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}}:host([theme="light"]){--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;color-scheme:light}:host([theme="dark"]){--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}*{box-sizing:border-box}button,select,input{font:inherit;color:inherit}.lbl{font-size:10px;color:var(--muted);letter-spacing:.02em}:focus-visible{outline:2px solid var(--mod);outline-offset:1px}.scroller{overflow-x:auto}.device{background:var(--device);border:1px solid var(--line);border-radius:4px;overflow:hidden;min-width:1160px}.titlebar{display:flex;align-items:center;gap:10px;padding:5px 10px;background:var(--panel);border-bottom:1px solid var(--line)}.titlebar h1{font-size:12px;font-weight:700;margin:0;letter-spacing:.02em}.titlebar .sp{flex:1}.pill{border:1px solid var(--line);background:var(--inset);border-radius:3px;padding:2px 7px;cursor:pointer}.pill[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}.onoff{width:10px;height:10px;border-radius:50%;background:var(--accent);display:inline-block}.voicedots{display:inline-flex;gap:3px}.voicedots i{width:6px;height:6px;border-radius:1px;background:var(--inset);border:1px solid var(--line)}.voicedots i.on{background:var(--accent);border-color:var(--accent)}.editor{display:grid;grid-template-columns:310px 210px minmax(0,1fr);gap:1px;background:var(--line)}.sec{background:var(--device);padding:10px 12px;display:flex;flex-direction:column;gap:10px;min-width:0}.sec h2{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin:0;font-weight:600;display:flex;justify-content:space-between;gap:8px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}.row.spread{justify-content:space-between}.banks{display:flex;flex-direction:column;gap:4px}.bank{display:grid;grid-template-columns:62px repeat(8,minmax(0,1fr));gap:2px;align-items:center}.bank .bl{font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}.eb{height:22px;border:1px solid var(--line);background:var(--inset);border-radius:2px;cursor:pointer;font-family:var(--mono);font-size:10px;padding:0}.eb:hover{border-color:var(--muted)}.eb[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:600}.engname{background:var(--inset);border-radius:3px;padding:6px 8px}.engname b{font-size:13px}.knob{display:flex;flex-direction:column;align-items:center;gap:2px;width:62px;-webkit-user-select:none;user-select:none;touch-action:none;cursor:ns-resize}.knob.big{width:86px}.knob svg{display:block;overflow:visible}.knob .kname{font-size:10px;font-weight:600;text-align:center}.knob .ksub{font-size:9px;color:var(--muted);text-align:center;min-height:2.4em;line-height:1.2}.knob .kval{font-family:var(--mono);font-size:10px;background:var(--inset);border-radius:2px;padding:0 4px;min-width:40px;text-align:center;white-space:nowrap}.trk{fill:none;stroke:var(--knob-track);stroke-linecap:round}.val{fill:none;stroke:var(--accent);stroke-linecap:round}.modarc{fill:none;stroke:var(--mod);stroke-linecap:round;opacity:.85}.cap{fill:var(--panel);stroke:var(--line)}.ptr{stroke:var(--fg);stroke-width:2;stroke-linecap:round}.seg{display:inline-flex;border:1px solid var(--line);border-radius:3px;overflow:hidden}.seg button{border:0;background:var(--inset);padding:3px 7px;cursor:pointer;border-right:1px solid var(--line)}.seg button:last-child{border-right:0}.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);font-weight:600}.field{display:flex;flex-direction:column;gap:3px;align-items:flex-start}.stepper{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:3px;background:var(--inset)}.stepper button{border:0;background:transparent;width:20px;cursor:pointer}.stepper button:disabled{opacity:.35;cursor:default}.stepper span{min-width:34px;text-align:center;font-family:var(--mono)}.tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:-2px 0 0}.tabs button{border:1px solid var(--line);border-bottom:0;background:var(--inset);padding:4px 10px;border-radius:3px 3px 0 0;cursor:pointer;font-weight:600}.tabs button[aria-selected=true]{background:var(--panel);color:var(--fg);box-shadow:inset 0 2px 0 var(--accent)}.tabbody{background:var(--panel);border:1px solid var(--line);border-top:0;padding:10px;border-radius:0 0 3px 3px;min-width:0}.mxwrap{overflow-x:auto}table.mx{border-collapse:separate;border-spacing:2px}.mx th{font-weight:600;font-size:10px;padding:2px 4px;white-space:nowrap}.mx thead th{color:var(--muted);text-align:center}.mx thead th.grp{font-size:9px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid var(--line)}.mx tbody th{text-align:left;min-width:96px}.mx tbody th .sub{display:block;font-weight:400;font-size:9px;color:var(--muted)}.cell{width:44px;height:22px;background:var(--inset);border-radius:2px;position:relative;cursor:ns-resize;touch-action:none;-webkit-user-select:none;user-select:none;font-family:var(--mono);font-size:9.5px;text-align:center;line-height:22px;overflow:hidden}.cell .f{position:absolute;top:3px;bottom:3px;border-radius:1px}.cell .f.p{left:50%;background:var(--mod)}.cell .f.n{right:50%;background:var(--neg)}.cell .t{position:relative;color:var(--fg)}.cell.zero .t{color:transparent}.cell:hover{outline:1px solid var(--muted)}.cell.on .t{font-weight:600}.mxfoot{display:flex;gap:14px;align-items:flex-start;margin-top:10px}.modgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:8px}.mcard{background:var(--device);border:1px solid var(--line);border-radius:3px;padding:8px;display:flex;flex-direction:column;gap:6px}.mcard header{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:700;font-size:11px}.mcard header .row{gap:4px;align-items:center}.mcard svg.plot{width:100%;height:64px;background:var(--inset);border-radius:2px;display:block}.plot .curve{fill:none;stroke:var(--mod);stroke-width:1.6}.plot .area{fill:var(--mod);opacity:.15}.plot .mid{stroke:var(--line);stroke-dasharray:2 3}.mcard .row{gap:2px;justify-content:space-between;flex-wrap:nowrap}.mcard .knob{width:48px}select{background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:2px 4px}.num{width:52px;background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:1px 4px;font-family:var(--mono)}.internals{display:flex;flex-direction:column;gap:12px}.slots{display:flex;gap:10px;flex-wrap:wrap}.slot{display:inline-flex;align-items:center;gap:4px}.slotname,.badge{font-family:var(--mono);font-size:10px;font-weight:700;color:var(--accent-ink);background:var(--mod);border-radius:2px;padding:0 4px}.igrid{display:grid;grid-template-columns:repeat(6,74px);gap:12px 8px}.icell{position:relative;display:flex;justify-content:center}.icell .badge{position:absolute;top:0;right:2px}.icell .knob .kname{min-height:2.6em;line-height:1.25}', na = -135, Ra = 135;
function Et(e, a, t, l) {
  const n = (l - 90) * Math.PI / 180;
  return [e + t * Math.cos(n), a + t * Math.sin(n)];
}
function sl(e, a, t, l, n) {
  n < l && ([l, n] = [n, l]), n - l < 0.5 && (n = l + 0.5);
  const [i, s] = Et(e, a, t, l), [u, r] = Et(e, a, t, n);
  return `M${i.toFixed(2)} ${s.toFixed(2)}A${t} ${t} 0 ${n - l > 180 ? 1 : 0} 1 ${u.toFixed(2)} ${r.toFixed(2)}`;
}
function yr(e, a) {
  return e = Math.min(1, Math.max(0, e)), a >= 0 ? 1 - Math.pow(1 - e, 1 + 3 * a) : Math.pow(e, 1 - 3 * a);
}
const He = (e) => `${Math.round(e * 100)}%`, ht = (e) => `${e > 0 ? "+" : ""}${Math.round(e * 100)}`, Ja = (e) => e < 1e3 ? `${e.toFixed(e < 10 ? 1 : 0)} ms` : `${(e / 1e3).toFixed(2)} s`, _r = (e) => `${e > 0 ? "+" : ""}${e} st`, Sr = (e) => `${e > 0 ? "+" : ""}${Math.round(e)} ct`, wr = (e) => e <= 0 ? "-inf" : `${(20 * Math.log10(e)).toFixed(1)} dB`, Cr = (e) => `${e < 10 ? e.toFixed(2) : e.toFixed(1)} Hz`, Ar = (e) => `${Math.round(e * 360)}°`, Mr = (e) => Math.abs(e) < 5e-3 ? "Both" : e < 0 ? `Out ${Math.round(-e * 100)}` : `Aux ${Math.round(e * 100)}`;
function Pr(e, a = !1) {
  return (t) => {
    const l = Math.abs(t), n = a || l >= 100 ? t.toFixed(0) : l >= 10 ? t.toFixed(1) : l >= 1 ? t.toFixed(2) : t.toFixed(3);
    return e ? `${n} ${e}` : n;
  };
}
const Er = /* @__PURE__ */ JSON.parse(`[{"id":0,"flags":1,"minValue":0,"maxValue":23,"defaultValue":8,"name":"Engine"},{"id":1,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Harmonics"},{"id":2,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Timbre"},{"id":3,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Morph"},{"id":4,"flags":3,"minValue":-48,"maxValue":48,"defaultValue":0,"name":"Coarse"},{"id":5,"flags":2,"minValue":-100,"maxValue":100,"defaultValue":0,"name":"Fine"},{"id":6,"flags":2,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Out/Aux"},{"id":7,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.8,"name":"Level"},{"id":8,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Note Mode"},{"id":9,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"LPG Mode"},{"id":10,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LPG Colour"},{"id":11,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LPG Decay"},{"id":12,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Accent"},{"id":13,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Voice Mode"},{"id":14,"flags":1,"minValue":1,"maxValue":16,"defaultValue":8,"name":"Voices"},{"id":15,"flags":0,"minValue":0,"maxValue":2000,"defaultValue":0,"name":"Glide"},{"id":16,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Time"},{"id":17,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Mod Amount"},{"id":18,"flags":1,"minValue":0,"maxValue":96,"defaultValue":48,"name":"Bend Range"},{"id":19,"flags":0,"minValue":20,"maxValue":300,"defaultValue":120,"name":"Tempo"},{"id":20,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"MIDI Mode"},{"id":100,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":2,"name":"Amp Attack"},{"id":101,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":300,"name":"Amp Decay"},{"id":102,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Amp Sustain"},{"id":103,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":200,"name":"Amp Release"},{"id":104,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp Attack Slope"},{"id":105,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Amp Decay Slope"},{"id":106,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Amp Release Slope"},{"id":107,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Amp Loop"},{"id":116,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":0,"name":"Env 2 Attack"},{"id":117,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":90,"name":"Env 2 Decay"},{"id":118,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Env 2 Sustain"},{"id":119,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":60,"name":"Env 2 Release"},{"id":120,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 Attack Slope"},{"id":121,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 2 Decay Slope"},{"id":122,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 2 Release Slope"},{"id":123,"flags":1,"minValue":0,"maxValue":2,"defaultValue":1,"name":"Env 2 Loop"},{"id":132,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":5,"name":"Env 3 Attack"},{"id":133,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":600,"name":"Env 3 Decay"},{"id":134,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.3,"name":"Env 3 Sustain"},{"id":135,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":400,"name":"Env 3 Release"},{"id":136,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 Attack Slope"},{"id":137,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 3 Decay Slope"},{"id":138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 3 Release Slope"},{"id":139,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Env 3 Loop"},{"id":200,"flags":1,"minValue":0,"maxValue":4,"defaultValue":0,"name":"LFO 1 Shape"},{"id":201,"flags":0,"minValue":0.01,"maxValue":40,"defaultValue":2.2,"name":"LFO 1 Rate"},{"id":202,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 1 Sync"},{"id":203,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 1 Amount"},{"id":204,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LFO 1 Shape Amount"},{"id":205,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 1 Phase"},{"id":206,"flags":0,"minValue":0,"maxValue":5000,"defaultValue":0,"name":"LFO 1 Fade In"},{"id":207,"flags":1,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 1 Retrigger"},{"id":208,"flags":1,"minValue":0,"maxValue":10,"defaultValue":6,"name":"LFO 1 Division"},{"id":216,"flags":1,"minValue":0,"maxValue":4,"defaultValue":4,"name":"LFO 2 Shape"},{"id":217,"flags":0,"minValue":0.01,"maxValue":40,"defaultValue":7,"name":"LFO 2 Rate"},{"id":218,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 2 Sync"},{"id":219,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 2 Amount"},{"id":220,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LFO 2 Shape Amount"},{"id":221,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 2 Phase"},{"id":222,"flags":0,"minValue":0,"maxValue":5000,"defaultValue":0,"name":"LFO 2 Fade In"},{"id":223,"flags":1,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 2 Retrigger"},{"id":224,"flags":1,"minValue":0,"maxValue":10,"defaultValue":6,"name":"LFO 2 Division"},{"id":1000,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Pitch"},{"id":1001,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Pitch"},{"id":1002,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Pitch"},{"id":1003,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Pitch"},{"id":1004,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Pitch"},{"id":1005,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Pitch"},{"id":1006,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Pitch"},{"id":1007,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Pitch"},{"id":1008,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Pitch"},{"id":1009,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Pitch"},{"id":1010,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Pitch"},{"id":1011,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Pitch"},{"id":1016,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Harmonics"},{"id":1017,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Harmonics"},{"id":1018,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Harmonics"},{"id":1019,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Harmonics"},{"id":1020,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Harmonics"},{"id":1021,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Harmonics"},{"id":1022,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Harmonics"},{"id":1023,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Harmonics"},{"id":1024,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Harmonics"},{"id":1025,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Harmonics"},{"id":1026,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Harmonics"},{"id":1027,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Harmonics"},{"id":1032,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Timbre"},{"id":1033,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Timbre"},{"id":1034,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Timbre"},{"id":1035,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Timbre"},{"id":1036,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Timbre"},{"id":1037,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Timbre"},{"id":1038,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Timbre"},{"id":1039,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Timbre"},{"id":1040,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Timbre"},{"id":1041,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Timbre"},{"id":1042,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Timbre"},{"id":1043,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Timbre"},{"id":1048,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Morph"},{"id":1049,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Morph"},{"id":1050,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Morph"},{"id":1051,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Morph"},{"id":1052,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Morph"},{"id":1053,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Morph"},{"id":1054,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Morph"},{"id":1055,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Morph"},{"id":1056,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Morph"},{"id":1057,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Morph"},{"id":1058,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Morph"},{"id":1059,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Morph"},{"id":1064,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Level"},{"id":1065,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Level"},{"id":1066,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Level"},{"id":1067,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Level"},{"id":1068,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Level"},{"id":1069,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Level"},{"id":1070,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Level"},{"id":1071,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Level"},{"id":1072,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Level"},{"id":1073,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Level"},{"id":1074,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Level"},{"id":1075,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Level"},{"id":1080,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Out/Aux"},{"id":1081,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Out/Aux"},{"id":1082,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Out/Aux"},{"id":1083,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Out/Aux"},{"id":1084,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Out/Aux"},{"id":1085,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Out/Aux"},{"id":1086,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Out/Aux"},{"id":1087,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Out/Aux"},{"id":1088,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Out/Aux"},{"id":1089,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Out/Aux"},{"id":1090,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Out/Aux"},{"id":1091,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Out/Aux"},{"id":1096,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Accent"},{"id":1097,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Accent"},{"id":1098,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Accent"},{"id":1099,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Accent"},{"id":1100,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Accent"},{"id":1101,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":1,"name":"Velocity > Accent"},{"id":1102,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Accent"},{"id":1103,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Accent"},{"id":1104,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Accent"},{"id":1105,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Accent"},{"id":1106,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Accent"},{"id":1107,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Accent"},{"id":1112,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > LPG Colour"},{"id":1113,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > LPG Colour"},{"id":1114,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > LPG Colour"},{"id":1115,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > LPG Colour"},{"id":1116,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > LPG Colour"},{"id":1117,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > LPG Colour"},{"id":1118,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > LPG Colour"},{"id":1119,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > LPG Colour"},{"id":1120,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > LPG Colour"},{"id":1121,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > LPG Colour"},{"id":1122,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > LPG Colour"},{"id":1123,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > LPG Colour"},{"id":1128,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > LPG Decay"},{"id":1129,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > LPG Decay"},{"id":1130,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > LPG Decay"},{"id":1131,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > LPG Decay"},{"id":1132,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > LPG Decay"},{"id":1133,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > LPG Decay"},{"id":1134,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > LPG Decay"},{"id":1135,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > LPG Decay"},{"id":1136,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > LPG Decay"},{"id":1137,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > LPG Decay"},{"id":1138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > LPG Decay"},{"id":1139,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > LPG Decay"},{"id":1144,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal A"},{"id":1145,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal A"},{"id":1146,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal A"},{"id":1147,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal A"},{"id":1148,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal A"},{"id":1149,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal A"},{"id":1150,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal A"},{"id":1151,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal A"},{"id":1152,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal A"},{"id":1153,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal A"},{"id":1154,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal A"},{"id":1155,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal A"},{"id":1160,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal B"},{"id":1161,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal B"},{"id":1162,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal B"},{"id":1163,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal B"},{"id":1164,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal B"},{"id":1165,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal B"},{"id":1166,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal B"},{"id":1167,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal B"},{"id":1168,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal B"},{"id":1169,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal B"},{"id":1170,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal B"},{"id":1171,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal B"},{"id":1176,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal C"},{"id":1177,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal C"},{"id":1178,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal C"},{"id":1179,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal C"},{"id":1180,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal C"},{"id":1181,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal C"},{"id":1182,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal C"},{"id":1183,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal C"},{"id":1184,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal C"},{"id":1185,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal C"},{"id":1186,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal C"},{"id":1187,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal C"},{"id":1192,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal D"},{"id":1193,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal D"},{"id":1194,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal D"},{"id":1195,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal D"},{"id":1196,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal D"},{"id":1197,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal D"},{"id":1198,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal D"},{"id":1199,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal D"},{"id":1200,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal D"},{"id":1201,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal D"},{"id":1202,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal D"},{"id":1203,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal D"},{"id":2000,"flags":0,"minValue":24,"maxValue":150,"defaultValue":120,"name":"Cutoff Span (st)"},{"id":2001,"flags":4,"minValue":4,"maxValue":200,"defaultValue":48,"name":"Max Resonance"},{"id":2002,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Drive (x)"},{"id":2003,"flags":4,"minValue":0.25,"maxValue":1,"defaultValue":0.5009999871253967,"name":"Sub Ratio (x)"},{"id":2004,"flags":4,"minValue":1000,"maxValue":18000,"defaultValue":12000,"name":"Max Cutoff (Hz)"},{"id":2005,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.125,"name":"Res Dead Zone"},{"id":2006,"flags":0,"minValue":0,"maxValue":0.20000000298023224,"defaultValue":0.02500000037252903,"name":"Stage 2 Q"},{"id":2007,"flags":0,"minValue":0,"maxValue":0.44999998807907104,"defaultValue":0.30000001192092896,"name":"Sub Onset"},{"id":2008,"flags":0,"minValue":0.5,"maxValue":0.9950000047683716,"defaultValue":0.9800000190734863,"name":"Max Pulse Width"},{"id":2009,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.4000000059604645,"name":"4-Pole Range"},{"id":2012,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2013,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2014,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2015,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2016,"flags":4,"minValue":1,"maxValue":24,"defaultValue":8,"name":"Max Index"},{"id":2017,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Mod Shape"},{"id":2018,"flags":0,"minValue":-0.49000000953674316,"maxValue":0.49000000953674316,"defaultValue":0.49000000953674316,"name":"Skew Range"},{"id":2019,"flags":0,"minValue":-12,"maxValue":12,"defaultValue":0,"name":"Mod Detune (st)"},{"id":2020,"flags":0,"minValue":1,"maxValue":3,"defaultValue":2,"name":"Index Curve"},{"id":2021,"flags":0,"minValue":0,"maxValue":4,"defaultValue":3.799999952316284,"name":"HF Taming"},{"id":2028,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2029,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2030,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2031,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2032,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2033,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2034,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2035,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2036,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2037,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2038,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2039,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2040,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2044,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2045,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2046,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2047,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2048,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2049,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2050,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2051,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2052,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2053,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2054,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2055,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2056,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2060,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2061,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2062,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2063,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2064,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2065,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2066,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2067,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2068,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2069,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2070,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2071,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2072,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2076,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2077,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2078,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2079,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2080,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Terrain Warp (x)"},{"id":2081,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Terrain Softness (x)"},{"id":2082,"flags":0,"minValue":0,"maxValue":2,"defaultValue":1.899999976158142,"name":"Offset Span"},{"id":2083,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.5,"name":"Aux PM Depth"},{"id":2084,"flags":0,"minValue":0,"maxValue":0.5,"defaultValue":0.10000000149011612,"name":"Min Radius"},{"id":2085,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.8999999761581421,"name":"Radius Span"},{"id":2086,"flags":0,"minValue":0,"maxValue":32,"defaultValue":8,"name":"HF Damping"},{"id":2092,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2093,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2094,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2095,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2096,"flags":4,"minValue":0.5,"maxValue":8,"defaultValue":2.200000047683716,"name":"Cutoff Offset (x)"},{"id":2097,"flags":4,"minValue":1,"maxValue":6,"defaultValue":1,"name":"Resonance"},{"id":2098,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Chorus Rate (x)"},{"id":2099,"flags":0,"minValue":0,"maxValue":1.399999976158142,"defaultValue":1,"name":"Chorus Depth (x)"},{"id":2100,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Saw 1' Level"},{"id":2101,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":1.5,"name":"Stereo Cutoff (x)"},{"id":2102,"flags":0,"minValue":0,"maxValue":0.6600000262260437,"defaultValue":0.33000001311302185,"name":"Crossfeed"},{"id":2103,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Chorus Floor"},{"id":2104,"flags":0,"minValue":36,"maxValue":126,"defaultValue":120,"name":"Cutoff Span (st)"},{"id":2105,"flags":4,"minValue":0.004999999888241291,"maxValue":1,"defaultValue":0.10000000149011612,"name":"Morph Response"},{"id":2108,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2109,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2110,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2111,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2112,"flags":0,"minValue":0.10000000149011612,"maxValue":0.8999999761581421,"defaultValue":0.5,"name":"Pulse Width"},{"id":2113,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"Sync Sweep"},{"id":2114,"flags":0,"minValue":0.10000000149011612,"maxValue":0.8999999761581421,"defaultValue":0.5099999904632568,"name":"PWM Low Ratio (x)"},{"id":2115,"flags":1,"minValue":2,"maxValue":8,"defaultValue":5,"name":"Bass Bits"},{"id":2116,"flags":1,"minValue":-3,"maxValue":1,"defaultValue":-1,"name":"Bass Octave (oct)"},{"id":2117,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":-1,"name":"Odd Voice Sign"},{"id":2124,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2125,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2126,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2127,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2128,"flags":0,"minValue":12,"maxValue":72,"defaultValue":48,"name":"Sync Range (st)"},{"id":2129,"flags":0,"minValue":-30,"maxValue":30,"defaultValue":1,"name":"Detune Beat (ct)"},{"id":2130,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.20000000298023224,"name":"Notch Depth"},{"id":2131,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.30000001192092896,"name":"Square Level"},{"id":2132,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Saw Level"},{"id":2133,"flags":4,"minValue":0.004999999888241291,"maxValue":0.5,"defaultValue":0.004999999888241291,"name":"Min Pulse Width"},{"id":2134,"flags":0,"minValue":0.800000011920929,"maxValue":1.5,"defaultValue":1.100000023841858,"name":"Saw PW Scale (x)"},{"id":2135,"flags":0,"minValue":0.20000000298023224,"maxValue":0.949999988079071,"defaultValue":0.5,"name":"Sync Onset"},{"id":2136,"flags":4,"minValue":1,"maxValue":32,"defaultValue":8,"name":"Square Fade (x)"},{"id":2137,"flags":0,"minValue":0.30000001192092896,"maxValue":0.949999988079071,"defaultValue":0.6600000262260437,"name":"Aux PW Onset"},{"id":2138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":1,"name":"Aux Difference"},{"id":2140,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2141,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2142,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2143,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2144,"flags":0,"minValue":0.05000000074505806,"maxValue":0.6000000238418579,"defaultValue":0.46000000834465027,"name":"Fold Range"},{"id":2145,"flags":0,"minValue":0.30000001192092896,"maxValue":0.699999988079071,"defaultValue":0.5,"name":"Fold Bias"},{"id":2146,"flags":0,"minValue":-0.44999998807907104,"maxValue":0.44999998807907104,"defaultValue":0.44999998807907104,"name":"Skew Range"},{"id":2147,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Aux Fold"},{"id":2148,"flags":0,"minValue":0,"maxValue":0.20000000298023224,"defaultValue":0.029999999329447746,"name":"Fold Floor"},{"id":2149,"flags":0,"minValue":0.05000000074505806,"maxValue":0.949999988079071,"defaultValue":0.5,"name":"Aux Skew"},{"id":2156,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2157,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2158,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2159,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2160,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":2,"name":"Max Index"},{"id":2161,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Feedback Depth"},{"id":2162,"flags":0,"minValue":-12,"maxValue":12,"defaultValue":0,"name":"Ratio Detune (st)"},{"id":2163,"flags":1,"minValue":0,"maxValue":3,"defaultValue":1,"name":"Sub Octave"},{"id":2164,"flags":0,"minValue":0,"maxValue":0.8999999761581421,"defaultValue":0.5,"name":"Chaos Depth"},{"id":2165,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.05000000074505806,"name":"Feedback Tone"},{"id":2166,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Sub PM Depth"},{"id":2167,"flags":0,"minValue":1,"maxValue":3,"defaultValue":2,"name":"Index Curve"},{"id":2172,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2173,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2174,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2175,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2176,"flags":0,"minValue":24,"maxValue":96,"defaultValue":84,"name":"Formant Span (st)"},{"id":2177,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Formant Spread (st)"},{"id":2178,"flags":0,"minValue":24,"maxValue":120,"defaultValue":96,"name":"Z Span (st)"},{"id":2179,"flags":4,"minValue":2,"maxValue":60,"defaultValue":15,"name":"Window Squeeze (x)"},{"id":2180,"flags":4,"minValue":2,"maxValue":60,"defaultValue":14.5,"name":"Window Stretch (x)"},{"id":2181,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1,"name":"Carrier Bleed (x)"},{"id":2182,"flags":0,"minValue":0,"maxValue":60,"defaultValue":24,"name":"Formant Base (st)"},{"id":2183,"flags":0,"minValue":0,"maxValue":2,"defaultValue":1,"name":"Formant 2 Level (x)"},{"id":2184,"flags":0,"minValue":0,"maxValue":96,"defaultValue":24,"name":"Shape Taming (x)"},{"id":2185,"flags":4,"minValue":0.05000000074505806,"maxValue":1,"defaultValue":0.30000001192092896,"name":"Low Cut (x)"},{"id":2188,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2189,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2190,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2191,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2192,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Bump Density"},{"id":2193,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":2,"name":"Max Slope"},{"id":2194,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Bump Phase"},{"id":2195,"flags":1,"minValue":4,"maxValue":24,"defaultValue":24,"name":"Partials"},{"id":2196,"flags":4,"minValue":0.0010000000474974513,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Min Slope"},{"id":2197,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.6000000238418579,"name":"Bump Narrowing"},{"id":2198,"flags":1,"minValue":0,"maxValue":4,"defaultValue":2,"name":"Peak Contrast"},{"id":2199,"flags":4,"minValue":0.00019999999494757503,"maxValue":1,"defaultValue":0.0010000000474974513,"name":"Spectral Rate"},{"id":2204,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2205,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2206,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2207,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2208,"flags":0,"minValue":0,"maxValue":7,"defaultValue":3,"name":"Step Zone"},{"id":2209,"flags":4,"minValue":1,"maxValue":64,"defaultValue":16,"name":"Step Sharpness (x)"},{"id":2210,"flags":4,"minValue":0.05000000074505806,"maxValue":8,"defaultValue":1,"name":"Tone (x)"},{"id":2211,"flags":1,"minValue":1,"maxValue":10,"defaultValue":5,"name":"Aux Bits"},{"id":2212,"flags":4,"minValue":0.10000000149011612,"maxValue":10,"defaultValue":1,"name":"Scan Speed (x)"},{"id":2213,"flags":4,"minValue":0.05000000074505806,"maxValue":5,"defaultValue":1,"name":"Knob Response (x)"},{"id":2220,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2221,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2222,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2223,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2224,"flags":0,"minValue":-0.30000001192092896,"maxValue":0.30000001192092896,"defaultValue":0,"name":"Crossover Shift"},{"id":2225,"flags":4,"minValue":5,"maxValue":200,"defaultValue":50,"name":"Crossfade Slope"},{"id":2226,"flags":4,"minValue":1,"maxValue":5,"defaultValue":2.1500000953674316,"name":"Organ Sweep"},{"id":2227,"flags":0,"minValue":0.20000000298023224,"maxValue":0.800000011920929,"defaultValue":0.5350000262260437,"name":"WT Scan Start"},{"id":2228,"flags":4,"minValue":1,"maxValue":6,"defaultValue":2.1500000953674316,"name":"WT Scan Span"},{"id":2229,"flags":0,"minValue":0.9700000286102295,"maxValue":1.0299999713897705,"defaultValue":1.003999948501587,"name":"Layer Detune (x)"},{"id":2230,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1,"name":"Fade Stagger (x)"},{"id":2231,"flags":0,"minValue":0,"maxValue":6,"defaultValue":3,"name":"Root Aux Gain"},{"id":2232,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.10000000149011612,"name":"Knob Response"},{"id":2236,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2237,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2238,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2239,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2240,"flags":4,"minValue":10,"maxValue":160,"defaultValue":40,"name":"Frame Rate (fps)"},{"id":2241,"flags":4,"minValue":0.5,"maxValue":6,"defaultValue":1.5,"name":"LPC Drive (x)"},{"id":2242,"flags":0,"minValue":0,"maxValue":48,"defaultValue":36,"name":"Formant Range (st)"},{"id":2243,"flags":4,"minValue":5,"maxValue":50,"defaultValue":20,"name":"Formant Q"},{"id":2244,"flags":0,"minValue":0,"maxValue":6,"defaultValue":2.5,"name":"SAM Shift Range (x)"},{"id":2245,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":2,"name":"LPC Clip"},{"id":2246,"flags":0,"minValue":0,"maxValue":90,"defaultValue":45,"name":"Stretch Slope (st)"},{"id":2247,"flags":4,"minValue":200,"maxValue":3000,"defaultValue":800,"name":"Glottal Tone (Hz)"},{"id":2248,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"SAM Buzz Cutoff (x)"},{"id":2252,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2253,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2254,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2255,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2256,"flags":0,"minValue":0,"maxValue":90,"defaultValue":48,"name":"Pitch Spread (st)"},{"id":2257,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Detune"},{"id":2258,"flags":4,"minValue":0.05000000074505806,"maxValue":2,"defaultValue":0.25,"name":"Grain Size"},{"id":2259,"flags":4,"minValue":0.10000000149011612,"maxValue":10,"defaultValue":1,"name":"Grain Rate (x)"},{"id":2260,"flags":4,"minValue":1,"maxValue":64,"defaultValue":16,"name":"Burst Speed"},{"id":2261,"flags":0,"minValue":0.4000000059604645,"maxValue":1,"defaultValue":0.800000011920929,"name":"Burst Decay"},{"id":2262,"flags":0,"minValue":0.800000011920929,"maxValue":1,"defaultValue":0.9700000286102295,"name":"Size Stagger"},{"id":2263,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1.5,"name":"Grain Jitter"},{"id":2264,"flags":0,"minValue":1,"maxValue":4,"defaultValue":3,"name":"Spread Curve"},{"id":2268,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2269,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2270,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2271,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2272,"flags":0,"minValue":-48,"maxValue":48,"defaultValue":0,"name":"Clock Floor (st)"},{"id":2273,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Band Spread (st)"},{"id":2274,"flags":0,"minValue":60,"maxValue":128,"defaultValue":120,"name":"Resonance Span (st)"},{"id":2275,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Filter Mode Shift"},{"id":2276,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Band Balance"},{"id":2277,"flags":0,"minValue":96,"maxValue":136,"defaultValue":128,"name":"Clock Ceiling (st)"},{"id":2278,"flags":4,"minValue":0.20000000298023224,"maxValue":2,"defaultValue":0.5,"name":"Q Floor"},{"id":2279,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Clock 2 Tracking"},{"id":2284,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2285,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2286,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2287,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2288,"flags":0,"minValue":0,"maxValue":96,"defaultValue":48,"name":"Pitch Spread (st)"},{"id":2289,"flags":0,"minValue":60,"maxValue":132,"defaultValue":120,"name":"Resonance Span (st)"},{"id":2290,"flags":0,"minValue":24,"maxValue":96,"defaultValue":72,"name":"Density Span (st)"},{"id":2291,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.800000011920929,"name":"Reverb Mix"},{"id":2292,"flags":1,"minValue":1,"maxValue":16,"defaultValue":6,"name":"Particles"},{"id":2293,"flags":0,"minValue":36,"maxValue":84,"defaultValue":60,"name":"Density Base (st)"},{"id":2294,"flags":4,"minValue":0.25,"maxValue":16,"defaultValue":1,"name":"Post LP Ratio (x)"},{"id":2295,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":0.5,"name":"Post LP Q"},{"id":2296,"flags":4,"minValue":200,"maxValue":16000,"defaultValue":12000,"name":"Pitch Ceiling (Hz)"},{"id":2297,"flags":0,"minValue":0,"maxValue":0.699999988079071,"defaultValue":0.5,"name":"Reverb Decay"},{"id":2298,"flags":0,"minValue":0.30000001192092896,"maxValue":0.800000011920929,"defaultValue":0.625,"name":"Reverb Diffusion"},{"id":2299,"flags":0,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.75,"name":"Reverb Brightness"},{"id":2300,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2301,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2302,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2303,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2304,"flags":0,"minValue":24,"maxValue":96,"defaultValue":60,"name":"Decay Span (st)"},{"id":2305,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Brightness Span (st)"},{"id":2306,"flags":0,"minValue":-0.949999988079071,"maxValue":0.949999988079071,"defaultValue":-0.6179999709129333,"name":"Stiffness"},{"id":2307,"flags":4,"minValue":0.10000000149011612,"maxValue":4,"defaultValue":1,"name":"Burst Length (cyc)"},{"id":2308,"flags":4,"minValue":1,"maxValue":16,"defaultValue":4,"name":"Exciter Ratio (x)"},{"id":2309,"flags":0,"minValue":24,"maxValue":96,"defaultValue":72,"name":"Exciter Range (st)"},{"id":2310,"flags":0,"minValue":0,"maxValue":24,"defaultValue":12,"name":"Damping Floor (st)"},{"id":2311,"flags":0,"minValue":0.019999999552965164,"maxValue":0.25,"defaultValue":0.22499999403953552,"name":"Stretch"},{"id":2312,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.10000000149011612,"name":"Jitter Depth"},{"id":2313,"flags":0,"minValue":0,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Buzz Depth"},{"id":2314,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Accent Tone"},{"id":2315,"flags":4,"minValue":1,"maxValue":16,"defaultValue":8,"name":"Bow Level"},{"id":2316,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2317,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2318,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2319,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2320,"flags":0,"minValue":0,"maxValue":0.5,"defaultValue":0.014999999664723873,"name":"Strike Position"},{"id":2321,"flags":4,"minValue":50,"maxValue":5000,"defaultValue":500,"name":"Decay Base"},{"id":2322,"flags":0,"minValue":0.8500000238418579,"maxValue":1,"defaultValue":0.9800000190734863,"name":"Stiffness Decay"},{"id":2323,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.15000000596046448,"name":"High Mode Sustain"},{"id":2324,"flags":0,"minValue":24,"maxValue":96,"defaultValue":60,"name":"Mallet Range (st)"},{"id":2325,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":1.5,"name":"Mallet Q"},{"id":2326,"flags":4,"minValue":0.029999999329447746,"maxValue":0.5,"defaultValue":0.11999999731779099,"name":"Strike Level"},{"id":2327,"flags":1,"minValue":1,"maxValue":8,"defaultValue":3,"name":"Anchor Partial"},{"id":2328,"flags":1,"minValue":4,"maxValue":24,"defaultValue":24,"name":"Modes"},{"id":2329,"flags":4,"minValue":1,"maxValue":16,"defaultValue":4,"name":"Bow Level"},{"id":2330,"flags":0,"minValue":40,"maxValue":100,"defaultValue":79.69999694824219,"name":"Decay Span"},{"id":2331,"flags":4,"minValue":0.0010000000474974513,"maxValue":1,"defaultValue":0.009999999776482582,"name":"Structure Slew"},{"id":2332,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2333,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2334,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2335,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2336,"flags":4,"minValue":0.20000000298023224,"maxValue":5,"defaultValue":1,"name":"Click Width (ms)"},{"id":2337,"flags":0,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Click Level"},{"id":2338,"flags":4,"minValue":0.05000000074505806,"maxValue":2,"defaultValue":0.20000000298023224,"name":"Click Tail (ms)"},{"id":2339,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.07999999821186066,"name":"Click Leak"},{"id":2340,"flags":4,"minValue":1,"maxValue":30,"defaultValue":6,"name":"Attack FM Time (ms)"},{"id":2341,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1.7000000476837158,"name":"Attack FM Depth"},{"id":2342,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.07999999821186066,"name":"Self FM Depth"},{"id":2343,"flags":0,"minValue":0,"maxValue":2,"defaultValue":0.800000011920929,"name":"Retrigger Bump"},{"id":2344,"flags":4,"minValue":300,"maxValue":5000,"defaultValue":1500,"name":"Resonance"},{"id":2345,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Drive Floor"},{"id":2346,"flags":0,"minValue":0,"maxValue":8,"defaultValue":3.5,"name":"Aux FM Depth"},{"id":2347,"flags":4,"minValue":1,"maxValue":30,"defaultValue":5,"name":"Aux Transient (ms)"},{"id":2348,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2349,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2350,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2351,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2352,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Shell Stretch (x)"},{"id":2353,"flags":4,"minValue":4,"maxValue":40,"defaultValue":16,"name":"Wire Tone (x)"},{"id":2354,"flags":0,"minValue":24,"maxValue":72,"defaultValue":50,"name":"Wire Decay Span (st)"},{"id":2355,"flags":4,"minValue":1,"maxValue":3,"defaultValue":1.4700000286102295,"name":"Aux Body Ratio (x)"},{"id":2356,"flags":4,"minValue":500,"maxValue":8000,"defaultValue":2000,"name":"Shell Q"},{"id":2357,"flags":4,"minValue":0.05000000074505806,"maxValue":1,"defaultValue":0.25,"name":"Overtone Decay"},{"id":2358,"flags":4,"minValue":0.20000000298023224,"maxValue":5,"defaultValue":1,"name":"Click Width (ms)"},{"id":2359,"flags":0,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Click Level"},{"id":2360,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Shell Drive (x)"},{"id":2361,"flags":0,"minValue":0,"maxValue":8,"defaultValue":4,"name":"Aux FM Depth"},{"id":2362,"flags":4,"minValue":1,"maxValue":40,"defaultValue":7,"name":"Aux FM Time (ms)"},{"id":2363,"flags":0,"minValue":0,"maxValue":150,"defaultValue":40,"name":"Aux Hold (ms)"},{"id":2364,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2365,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2366,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2367,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2368,"flags":4,"minValue":0.5,"maxValue":8,"defaultValue":2,"name":"Metal Pitch (x)"},{"id":2369,"flags":0,"minValue":48,"maxValue":108,"defaultValue":84,"name":"Decay Span (st)"},{"id":2370,"flags":4,"minValue":50,"maxValue":1000,"defaultValue":150,"name":"Tone Base (Hz)"},{"id":2371,"flags":4,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Band Q"},{"id":2372,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Cluster Spread (x)"},{"id":2373,"flags":0,"minValue":36,"maxValue":96,"defaultValue":72,"name":"Tone Span (st)"},{"id":2374,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"HPF Ratio (x)"},{"id":2375,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"Noise Clock (x)"},{"id":2376,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.5,"name":"Choke Level"},{"id":2377,"flags":0,"minValue":0,"maxValue":60,"defaultValue":36,"name":"Choke Span (st)"},{"id":2378,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Ring Mod Upper (x)"},{"id":2379,"flags":4,"minValue":0.0010000000474974513,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Ring Mod Knee"},{"id":2380,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2381,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2382,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2383,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"}]`), Fr = {
  parameters: Er
}, $l = Fr.parameters, jt = new Map($l.map((e) => [e.id, e])), _ = {
  engine: 0,
  harmonics: 1,
  timbre: 2,
  morph: 3,
  coarse: 4,
  fine: 5,
  outAux: 6,
  level: 7,
  noteMode: 8,
  lpgMode: 9,
  lpgColour: 10,
  lpgDecay: 11,
  accent: 12,
  voiceMode: 13,
  voices: 14,
  glide: 15,
  modTime: 16,
  modAmount: 17,
  bendRange: 18,
  tempo: 19,
  midiMode: 20
}, ie = {
  attack: 0,
  decay: 1,
  sustain: 2,
  release: 3,
  attackSlope: 4,
  decaySlope: 5,
  releaseSlope: 6,
  loop: 7
}, oe = {
  shape: 0,
  rate: 1,
  sync: 2,
  amount: 3,
  skew: 4,
  phase: 5,
  fadeIn: 6,
  retrigger: 7,
  division: 8
}, $i = 1, Or = 4, Na = (e, a) => 100 + 16 * e + a, Bi = (e, a) => 200 + 16 * e + a, Pa = (e, a) => 1e3 + 16 * e + a, xt = [
  { name: "Amp", group: "Env" },
  { name: "Env 2", group: "Env" },
  { name: "Env 3", group: "Env" },
  { name: "LFO 1", group: "LFO" },
  { name: "LFO 2", group: "LFO" },
  { name: "Vel", group: "Note" },
  { name: "Key", group: "Note" },
  { name: "Rand", group: "Note" },
  { name: "Bend", group: "Expr" },
  { name: "Press", group: "Expr" },
  { name: "Slide", group: "Expr" },
  { name: "ModW", group: "Expr" }
], Tr = [
  { name: "Pitch", unit: "±48 st" },
  { name: "Harmonics" },
  { name: "Timbre" },
  { name: "Morph" },
  { name: "Level", unit: "×" },
  { name: "Out ⇄ Aux" },
  { name: "Accent" },
  { name: "LPG Colour" },
  { name: "LPG Decay" },
  { name: "Internal A", slot: 0 },
  { name: "Internal B", slot: 1 },
  { name: "Internal C", slot: 2 },
  { name: "Internal D", slot: 3 }
], ul = ["A", "B", "C", "D"], Ni = (e, a) => 2e3 + 16 * e + a, bt = (e, a) => Ni(e, 12 + a), Dr = 9;
function Hi(e) {
  const a = [];
  for (let t = 0; t < 12; t++) {
    const l = jt.get(Ni(e, t));
    if (!l) continue;
    const n = /^(.*?)(?: \((.+)\))?$/.exec(l.name);
    a.push({ k: t, id: l.id, name: n[1], unit: n[2] ?? "", info: l });
  }
  return a;
}
const kr = ["1/32", "1/16T", "1/16", "1/8T", "1/8", "1/4T", "1/4", "1/2", "1 bar", "2 bar", "4 bar"], Rr = ["Sine", "Triangle", "Saw", "Square", "Random"];
function ji() {
  const e = {};
  for (const a of $l) e[a.id] = a.defaultValue;
  return e;
}
function _l(e, a) {
  const t = jt.get(e);
  if (!t || !Number.isFinite(a)) return NaN;
  let l = Math.min(t.maxValue, Math.max(t.minValue, a));
  return t.flags & 1 && (l = Math.round(l)), l;
}
function Sn(e) {
  const a = typeof e == "string" ? JSON.parse(e) : e, t = a && typeof a == "object" && "values" in a ? a.values : a;
  if (!t || typeof t != "object") throw new Error("Plaits state must be an object of parameter values");
  const l = ji();
  for (const [n, i] of Object.entries(t)) {
    const s = _l(Number(n), Number(i));
    Number.isNaN(s) || (l[Number(n)] = s);
  }
  return l;
}
function wn(e, a) {
  const t = {};
  for (const l of $l) {
    const n = e[l.id];
    n !== void 0 && n !== l.defaultValue && (t[String(l.id)] = n);
  }
  return { format: "plaits-browser", version: 1, ...a ? { name: a } : {}, values: t };
}
const ta = Symbol("plaits-editor");
function Lr(e) {
  const a = /* @__PURE__ */ It(ji()), t = /* @__PURE__ */ Xt("Init"), l = /* @__PURE__ */ Xt(0), n = /* @__PURE__ */ Xt("matrix"), i = /* @__PURE__ */ new Map();
  let s = !1;
  function u() {
    if (s = !1, !i.size) return;
    const d = [...i].map(([f, m]) => ({ id: f, value: m }));
    i.clear(), e.parameters(d);
  }
  function r(d) {
    for (const [f, m] of Object.entries(d)) a[Number(f)] = m;
  }
  return {
    values: a,
    presetName: t,
    activity: l,
    tab: n,
    get(d) {
      return a[d];
    },
    /** A user edit: stored and reported to the host (batched per task). */
    set(d, f) {
      const m = _l(d, f);
      Number.isNaN(m) || a[d] === m || (a[d] = m, i.set(d, m), s || (s = !0, queueMicrotask(u)));
    },
    /** Total matrix depth on a target row, for the knob rings. */
    targetDepth(d) {
      let f = 0;
      for (let m = 0; m < xt.length; ++m) f += Math.abs(a[Pa(d, m)]);
      return f * a[_.modAmount];
    },
    /** A user-chosen whole patch: replaces everything and reports it. */
    applyPreset(d) {
      i.clear(), r(Sn(d)), t.value = d.name ?? "Untitled", e.preset(wn(a, t.value));
    },
    // Host-facing, silent.
    loadState(d) {
      r(Sn(d));
      const f = typeof d == "string" ? JSON.parse(d) : d;
      t.value = f && typeof f.name == "string" ? f.name : "Untitled";
    },
    setParameters(d) {
      for (const { id: f, value: m } of d) {
        if (!jt.has(f)) continue;
        const V = _l(f, m);
        Number.isNaN(V) || (a[f] = V);
      }
    },
    getState() {
      return wn(a, t.value);
    },
    getParameterValues() {
      const d = {};
      for (const [f, m] of Object.entries(a)) d[f] = m;
      return d;
    }
  };
}
const Ir = ["aria-label", "aria-valuenow"], $r = ["width", "height", "viewBox"], Br = ["stroke-width", "d"], Nr = ["stroke-width", "d"], Hr = ["stroke-width", "d"], jr = ["cx", "cy", "r"], Wr = ["x1", "y1", "x2", "y2"], Kr = { class: "kname" }, Ur = {
  key: 0,
  class: "ksub"
}, Gr = { class: "kval" }, Q = /* @__PURE__ */ fa({
  __name: "Knob",
  props: {
    id: {},
    name: {},
    sub: {},
    size: {},
    curve: {},
    format: { type: Function },
    target: {},
    ringScale: {}
  },
  setup(e) {
    const a = e, t = Ae(ta), l = le(() => jt.get(a.id)), n = le(() => t.values[a.id]), i = le(() => a.curve ?? (l.value.flags & Or ? "log" : void 0));
    function s(w) {
      const { minValue: C, maxValue: j } = l.value;
      return i.value === "pow" ? Math.cbrt(Math.max(0, (w - C) / (j - C))) : i.value === "log" ? Math.log(w / C) / Math.log(j / C) : (w - C) / (j - C);
    }
    function u(w) {
      const { minValue: C, maxValue: j } = l.value;
      return w = Math.min(1, Math.max(0, w)), i.value === "pow" ? C + (j - C) * w * w * w : i.value === "log" ? C * Math.pow(j / C, w) : C + (j - C) * w;
    }
    const r = le(() => a.size === "big" ? 46 : a.size === "small" ? 26 : 32), d = le(() => r.value + 8), f = le(() => a.size === "big" ? 4 : 3), m = le(() => na + s(n.value) * (Ra - na)), V = le(() => {
      const w = d.value / 2, C = r.value / 2, j = f.value, ce = l.value.minValue < 0 && l.value.maxValue > 0 ? na + s(0) * (Ra - na) : na;
      let ve = "";
      if (a.target !== void 0) {
        const la = t.targetDepth(a.target) * (a.ringScale ?? 1) * (Ra - na);
        la > 0 && (ve = sl(w, w, C + j + 1, Math.max(na, m.value - la), Math.min(Ra, m.value + la)));
      }
      const [_a, Je] = Et(w, w, C * 0.55, m.value), [da, Sa] = Et(w, w, C - j, m.value);
      return { c: w, r: C, w: j, track: sl(w, w, C, na, Ra), value: sl(w, w, C, ce, m.value), mod: ve, ptr: { x1: _a, y1: Je, x2: da, y2: Sa } };
    });
    let y = null;
    function L(w) {
      let C = u(s(n.value) + w);
      if (l.value.flags & $i) {
        const j = Math.sign(w);
        j && Math.round(C) === n.value && Math.abs(w) > 4e-3 && (C = n.value + j);
      }
      t.set(a.id, C);
    }
    function F(w) {
      w.button === 0 && (y = w.clientY, w.currentTarget.setPointerCapture(w.pointerId), w.preventDefault());
    }
    function U(w) {
      if (y === null) return;
      const C = y - w.clientY;
      y = w.clientY, L(C * (w.shiftKey ? 0.1 : 1) / 160);
    }
    function H() {
      y = null;
    }
    function B(w) {
      const C = w.shiftKey ? 5e-3 : 0.02;
      (w.key === "ArrowUp" || w.key === "ArrowRight") && (L(C), w.preventDefault()), (w.key === "ArrowDown" || w.key === "ArrowLeft") && (L(-C), w.preventDefault());
    }
    return (w, C) => (D(), k("div", {
      class: va(["knob", { big: e.size === "big" }]),
      tabindex: "0",
      role: "slider",
      "aria-label": e.name,
      "aria-valuenow": n.value,
      onPointerdown: F,
      onPointermove: U,
      onPointerup: H,
      onPointercancel: H,
      onDblclick: C[0] || (C[0] = (j) => h(t).set(e.id, l.value.defaultValue)),
      onKeydown: B
    }, [
      (D(), k("svg", {
        width: d.value,
        height: d.value,
        viewBox: `0 0 ${d.value} ${d.value}`
      }, [
        S("path", {
          class: "trk",
          "stroke-width": V.value.w,
          d: V.value.track
        }, null, 8, Br),
        S("path", {
          class: "val",
          "stroke-width": V.value.w,
          d: V.value.value
        }, null, 8, Nr),
        V.value.mod ? (D(), k("path", {
          key: 0,
          class: "modarc",
          "stroke-width": V.value.w - 1,
          d: V.value.mod
        }, null, 8, Hr)) : lt("", !0),
        S("circle", {
          class: "cap",
          cx: V.value.c,
          cy: V.value.c,
          r: V.value.r - V.value.w - 2
        }, null, 8, jr),
        S("line", {
          class: "ptr",
          x1: V.value.ptr.x1,
          y1: V.value.ptr.y1,
          x2: V.value.ptr.x2,
          y2: V.value.ptr.y2
        }, null, 8, Wr)
      ], 8, $r)),
      S("div", Kr, z(e.name), 1),
      e.sub !== void 0 ? (D(), k("div", Ur, z(e.sub), 1)) : lt("", !0),
      S("div", Gr, z(e.format(n.value)), 1)
    ], 42, Ir));
  }
}), zr = { class: "mcard" }, qr = ["value", "aria-label"], Jr = ["value"], Yr = ["viewBox"], Xr = ["d"], Qr = ["d"], Zr = { class: "row" }, rl = 340, La = 64, eo = /* @__PURE__ */ fa({
  __name: "EnvCard",
  props: {
    index: {},
    name: {}
  },
  setup(e) {
    const a = e, t = Ae(ta), l = (s) => Na(a.index, s), n = [[0, "Hold sustain"], [1, "Trigger (one-shot)"], [2, "Loop"]], i = le(() => {
      const s = (H) => t.values[l(H)], u = s(ie.attack), r = s(ie.decay), d = s(ie.sustain), f = s(ie.release), m = s(ie.loop) === 1 ? 0 : Math.max(60, 0.25 * (u + r + f)), V = rl / (u + r + m + f || 1), y = (H) => La - 4 - H * (La - 8), L = [], F = (H, B, w, C, j, Se) => {
        for (let ce = 0; ce <= Se; ce++) {
          const ve = ce / Se;
          L.push([(H + ve * B) * V, y(w + (C - w) * yr(ve, j))]);
        }
      };
      F(0, u, 0, 1, s(ie.attackSlope), 16), F(u, r, 1, d, s(ie.decaySlope), 32), L.push([(u + r + m) * V, y(d)]), F(u + r + m, f, d, 0, s(ie.releaseSlope), 32);
      const U = L.map((H, B) => `${B ? "L" : "M"}${H[0].toFixed(1)} ${H[1].toFixed(1)}`).join("");
      return { path: U, area: `${U}L${rl} ${La - 4}L0 ${La - 4}Z` };
    });
    return (s, u) => (D(), k("div", zr, [
      S("header", null, [
        S("span", null, z(e.name), 1),
        S("select", {
          value: h(t).values[l(h(ie).loop)],
          "aria-label": `${e.name} loop mode`,
          onChange: u[0] || (u[0] = (r) => h(t).set(l(h(ie).loop), Number(r.target.value)))
        }, [
          (D(), k(q, null, de(n, ([r, d]) => S("option", {
            key: r,
            value: r
          }, z(d), 9, Jr)), 64))
        ], 40, qr)
      ]),
      (D(), k("svg", {
        class: "plot",
        viewBox: `0 0 ${rl} ${La}`,
        preserveAspectRatio: "none"
      }, [
        S("path", {
          class: "area",
          d: i.value.area
        }, null, 8, Xr),
        S("path", {
          class: "curve",
          d: i.value.path
        }, null, 8, Qr)
      ], 8, Yr)),
      S("div", Zr, [
        $(Q, {
          id: l(h(ie).attack),
          name: "Attack",
          curve: "pow",
          format: h(Ja)
        }, null, 8, ["id", "format"]),
        $(Q, {
          id: l(h(ie).decay),
          name: "Decay",
          curve: "pow",
          format: h(Ja)
        }, null, 8, ["id", "format"]),
        $(Q, {
          id: l(h(ie).sustain),
          name: "Sustain",
          format: h(He)
        }, null, 8, ["id", "format"]),
        $(Q, {
          id: l(h(ie).release),
          name: "Release",
          curve: "pow",
          format: h(Ja)
        }, null, 8, ["id", "format"]),
        $(Q, {
          id: l(h(ie).attackSlope),
          name: "A slope",
          size: "small",
          format: h(ht)
        }, null, 8, ["id", "format"]),
        $(Q, {
          id: l(h(ie).decaySlope),
          name: "D slope",
          size: "small",
          format: h(ht)
        }, null, 8, ["id", "format"]),
        $(Q, {
          id: l(h(ie).releaseSlope),
          name: "R slope",
          size: "small",
          format: h(ht)
        }, null, 8, ["id", "format"])
      ])
    ]));
  }
}), ao = {
  key: 0,
  class: "internals"
}, to = { class: "slots" }, lo = { class: "slotname" }, no = ["value", "aria-label", "onChange"], io = ["value"], so = { class: "igrid" }, uo = {
  key: 0,
  class: "badge"
}, ro = {
  key: 1,
  class: "lbl"
}, oo = /* @__PURE__ */ fa({
  __name: "InternalsTab",
  setup(e) {
    const a = Ae(ta), t = le(() => a.values[_.engine]), l = le(() => Hi(t.value)), n = le(() => {
      const s = /* @__PURE__ */ new Map();
      return ul.forEach((u, r) => {
        const d = a.values[bt(t.value, r)];
        d >= 0 && !s.has(d) && s.set(d, r);
      }), s;
    });
    function i(s, u) {
      a.set(bt(t.value, s), Number(u.target.value));
    }
    return (s, u) => l.value.length ? (D(), k("div", ao, [
      S("div", to, [
        (D(!0), k(q, null, de(h(ul), (r, d) => (D(), k("label", {
          key: r,
          class: "slot"
        }, [
          S("span", lo, z(r), 1),
          S("select", {
            value: h(a).values[h(bt)(t.value, d)],
            "aria-label": `Internal ${r}`,
            onChange: (f) => i(d, f)
          }, [
            u[0] || (u[0] = S("option", { value: -1 }, "—", -1)),
            (D(!0), k(q, null, de(l.value, (f) => (D(), k("option", {
              key: f.k,
              value: f.k
            }, z(f.name), 9, io))), 128))
          ], 40, no)
        ]))), 128))
      ]),
      S("div", so, [
        (D(!0), k(q, null, de(l.value, (r) => (D(), k("div", {
          key: `${t.value}-${r.k}`,
          class: "icell"
        }, [
          n.value.has(r.k) ? (D(), k("span", uo, z(h(ul)[n.value.get(r.k)]), 1)) : lt("", !0),
          $(Q, {
            id: r.id,
            name: r.name,
            format: h(Pr)(r.unit, (r.info.flags & h($i)) !== 0),
            target: n.value.has(r.k) ? h(Dr) + n.value.get(r.k) : void 0
          }, null, 8, ["id", "name", "format", "target"])
        ]))), 128))
      ])
    ])) : (D(), k("div", ro, "—"));
  }
}), fo = { class: "mcard" }, co = { class: "row" }, mo = ["value", "aria-label"], Vo = ["value"], po = ["aria-pressed"], go = ["aria-pressed"], ho = ["viewBox"], xo = ["y1", "y2"], bo = ["d"], vo = { class: "row" }, ol = 340, Ia = 64, yo = /* @__PURE__ */ fa({
  __name: "LfoCard",
  props: {
    index: {}
  },
  setup(e) {
    const a = e, t = Ae(ta), l = (r) => Bi(a.index, r), n = le(() => t.values[l(oe.sync)] > 0.5), i = (r) => t.set(l(r), t.values[l(r)] > 0.5 ? 0 : 1), s = (r) => kr[r] ?? "", u = le(() => {
      const r = (F) => t.values[l(F)], d = r(oe.shape), f = r(oe.phase), m = r(oe.amount), V = Math.min(0.98, Math.max(0.02, r(oe.skew))), y = [0.6, -0.4, 0.9, -0.8, 0.1, 0.5, -0.2, -0.7, 0.3], L = [];
      for (let F = 0; F <= 200; F++) {
        const U = F / 200, H = (U * 2 + f) % 1, B = H < V ? 0.5 * H / V : 0.5 + 0.5 * (H - V) / (1 - V);
        let w;
        d === 0 ? w = Math.sin(2 * Math.PI * B) : d === 1 ? w = B < 0.5 ? 4 * B - 1 : 3 - 4 * B : d === 2 ? w = 1 - 2 * B : d === 3 ? w = H < V ? 1 : -1 : w = y[Math.floor((U * 2 + f) * 4) % y.length], L.push(`${F ? "L" : "M"}${(U * ol).toFixed(1)} ${(Ia / 2 - w * m * (Ia / 2 - 5)).toFixed(1)}`);
      }
      return L.join("");
    });
    return (r, d) => (D(), k("div", fo, [
      S("header", null, [
        S("span", null, "LFO " + z(e.index + 1), 1),
        S("span", co, [
          S("select", {
            value: h(t).values[l(h(oe).shape)],
            "aria-label": `LFO ${e.index + 1} shape`,
            onChange: d[0] || (d[0] = (f) => h(t).set(l(h(oe).shape), Number(f.target.value)))
          }, [
            (D(!0), k(q, null, de(h(Rr), (f, m) => (D(), k("option", {
              key: m,
              value: m
            }, z(f), 9, Vo))), 128))
          ], 40, mo),
          S("button", {
            class: "pill",
            "aria-pressed": n.value,
            onClick: d[1] || (d[1] = (f) => i(h(oe).sync))
          }, "Sync", 8, po),
          S("button", {
            class: "pill",
            "aria-pressed": h(t).values[l(h(oe).retrigger)] > 0.5,
            onClick: d[2] || (d[2] = (f) => i(h(oe).retrigger))
          }, "Retrig", 8, go)
        ])
      ]),
      (D(), k("svg", {
        class: "plot",
        viewBox: `0 0 ${ol} ${Ia}`,
        preserveAspectRatio: "none"
      }, [
        S("line", {
          class: "mid",
          x1: "0",
          x2: ol,
          y1: Ia / 2,
          y2: Ia / 2
        }, null, 8, xo),
        S("path", {
          class: "curve",
          d: u.value
        }, null, 8, bo)
      ], 8, ho)),
      S("div", vo, [
        n.value ? (D(), at(Q, {
          key: 0,
          id: l(h(oe).division),
          name: "Rate",
          format: s
        }, null, 8, ["id"])) : (D(), at(Q, {
          key: 1,
          id: l(h(oe).rate),
          name: "Rate",
          curve: "log",
          format: h(Cr)
        }, null, 8, ["id", "format"])),
        $(Q, {
          id: l(h(oe).amount),
          name: "Amount",
          format: h(He)
        }, null, 8, ["id", "format"]),
        $(Q, {
          id: l(h(oe).skew),
          name: "Shape",
          format: h(He)
        }, null, 8, ["id", "format"]),
        $(Q, {
          id: l(h(oe).phase),
          name: "Phase",
          format: h(Ar)
        }, null, 8, ["id", "format"]),
        $(Q, {
          id: l(h(oe).fadeIn),
          name: "Fade in",
          curve: "pow",
          format: h(Ja)
        }, null, 8, ["id", "format"])
      ])
    ]));
  }
}), _o = { class: "mxwrap" }, So = { class: "mx" }, wo = ["colspan"], Co = {
  key: 0,
  class: "sub"
}, Ao = {
  key: 1,
  class: "sub"
}, Mo = ["title", "onPointerdown", "onDblclick"], Po = { class: "t" }, Eo = { class: "mxfoot" }, Fo = /* @__PURE__ */ fa({
  __name: "MatrixTab",
  setup(e) {
    const a = Ae(ta), t = le(() => {
      const f = [];
      for (const m of xt) {
        const V = f[f.length - 1];
        V && V.name === m.group ? V.span++ : f.push({ name: m.group, span: 1 });
      }
      return f;
    }), l = le(() => {
      const f = a.values[_.engine], m = Hi(f);
      return [0, 1, 2, 3].map((V) => {
        var y;
        return ((y = m.find((L) => L.k === a.values[bt(f, V)])) == null ? void 0 : y.name) ?? "—";
      });
    }), n = (f, m) => Math.round(a.values[Pa(f, m)] * 100), i = (f, m, V) => a.set(Pa(f, m), Math.round(Math.max(-1, Math.min(1, V)) * 100) / 100);
    let s = null;
    function u(f, m, V) {
      f.button === 0 && (s = { t: m, s: V, y: f.clientY }, f.currentTarget.setPointerCapture(f.pointerId), f.preventDefault());
    }
    function r(f) {
      if (!s) return;
      const m = s.y - f.clientY;
      s.y = f.clientY, i(s.t, s.s, a.values[Pa(s.t, s.s)] + m * (f.shiftKey ? 1e-3 : 8e-3));
    }
    function d() {
      s = null;
    }
    return (f, m) => (D(), k(q, null, [
      S("div", _o, [
        S("table", So, [
          S("thead", null, [
            S("tr", null, [
              m[0] || (m[0] = S("th", null, null, -1)),
              (D(!0), k(q, null, de(t.value, (V) => (D(), k("th", {
                key: V.name,
                class: "grp",
                colspan: V.span
              }, z(V.name), 9, wo))), 128))
            ]),
            S("tr", null, [
              m[1] || (m[1] = S("th", null, null, -1)),
              (D(!0), k(q, null, de(h(xt), (V) => (D(), k("th", {
                key: V.name
              }, z(V.name), 1))), 128))
            ])
          ]),
          S("tbody", null, [
            (D(!0), k(q, null, de(h(Tr), (V, y) => (D(), k("tr", {
              key: V.name
            }, [
              S("th", null, [
                Ti(z(V.name), 1),
                "unit" in V ? (D(), k("span", Co, z(V.unit), 1)) : "slot" in V ? (D(), k("span", Ao, z(l.value[V.slot]), 1)) : lt("", !0)
              ]),
              (D(!0), k(q, null, de(h(xt), (L, F) => (D(), k("td", {
                key: L.name
              }, [
                S("div", {
                  class: va(["cell", n(y, F) === 0 ? "zero" : "on"]),
                  title: `${L.name} → ${V.name}`,
                  onPointerdown: (U) => u(U, y, F),
                  onPointermove: r,
                  onPointerup: d,
                  onPointercancel: d,
                  onDblclick: (U) => i(y, F, 0)
                }, [
                  S("span", {
                    class: va(["f", n(y, F) >= 0 ? "p" : "n"]),
                    style: kt({ width: `${Math.abs(n(y, F)) / 2}%` })
                  }, null, 6),
                  S("span", Po, z(n(y, F) > 0 ? "+" : "") + z(n(y, F)), 1)
                ], 42, Mo)
              ]))), 128))
            ]))), 128))
          ])
        ])
      ]),
      S("div", Eo, [
        $(Q, {
          id: h(_).modTime,
          name: "Time",
          format: h(ht)
        }, null, 8, ["id", "format"]),
        $(Q, {
          id: h(_).modAmount,
          name: "Amount",
          format: h(He)
        }, null, 8, ["id", "format"])
      ])
    ], 64));
  }
}), Oo = { class: "seg" }, To = ["aria-pressed", "onClick"], Vt = /* @__PURE__ */ fa({
  __name: "Seg",
  props: {
    id: {},
    options: {}
  },
  setup(e) {
    const a = Ae(ta);
    return (t, l) => (D(), k("span", Oo, [
      (D(!0), k(q, null, de(e.options, ([n, i]) => (D(), k("button", {
        key: n,
        "aria-pressed": h(a).values[e.id] === n,
        onClick: (s) => h(a).set(e.id, n)
      }, z(i), 9, To))), 128))
    ]));
  }
}), Do = { class: "field" }, ko = { class: "lbl" }, Ro = { class: "stepper" }, Lo = ["disabled", "aria-label"], Io = ["disabled", "aria-label"], Cn = /* @__PURE__ */ fa({
  __name: "Stepper",
  props: {
    id: {},
    label: {},
    disabled: { type: Boolean }
  },
  setup(e) {
    const a = Ae(ta);
    return (t, l) => (D(), k("div", Do, [
      S("span", ko, z(e.label), 1),
      S("span", Ro, [
        S("button", {
          disabled: e.disabled,
          "aria-label": `Decrease ${e.label}`,
          onClick: l[0] || (l[0] = (n) => h(a).set(e.id, h(a).values[e.id] - 1))
        }, "−", 8, Lo),
        S("span", null, z(e.disabled ? 1 : h(a).values[e.id]), 1),
        S("button", {
          disabled: e.disabled,
          "aria-label": `Increase ${e.label}`,
          onClick: l[1] || (l[1] = (n) => h(a).set(e.id, h(a).values[e.id] + 1))
        }, "+", 8, Io)
      ])
    ]));
  }
}), An = [
  { short: "VA + VCF", description: "Classic waveshapes through a resonant filter", harmonics: "Resonance", timbre: "Cutoff", morph: "Shape / sub" },
  { short: "Phase dist.", description: "CZ-style phase distortion", harmonics: "Mod ratio", timbre: "Amount", morph: "Asymmetry" },
  { short: "6-op FM A", description: "DX7-style 6-operator FM, patch bank 1", harmonics: "Patch", timbre: "Mod level", morph: "Env stretch" },
  { short: "6-op FM B", description: "DX7-style 6-operator FM, patch bank 2", harmonics: "Patch", timbre: "Mod level", morph: "Env stretch" },
  { short: "6-op FM C", description: "DX7-style 6-operator FM, patch bank 3", harmonics: "Patch", timbre: "Mod level", morph: "Env stretch" },
  { short: "Wave terrain", description: "Orbit through a 2D terrain function", harmonics: "Terrain", timbre: "Path radius", morph: "Path offset" },
  { short: "String machine", description: "Divide-down string ensemble playing chords", harmonics: "Chord", timbre: "Chorus / filter", morph: "Registration" },
  { short: "Chiptune", description: "Square chords, NES triangle bass, arpeggiator on strike", harmonics: "Chord", timbre: "Arp / voicing", morph: "Pulse / sync" },
  { short: "VA pair", description: "Two virtual-analog oscillators with detune", harmonics: "Detune", timbre: "Square PW / sync", morph: "Saw shape" },
  { short: "Waveshaper", description: "Waveshaping and wavefolding", harmonics: "Shaper", timbre: "Fold", morph: "Asymmetry" },
  { short: "2-op FM", description: "Two-operator phase modulation with feedback", harmonics: "Ratio", timbre: "Index", morph: "Feedback" },
  { short: "Grain / formant", description: "Formant and grainlet oscillators", harmonics: "Formant ratio", timbre: "Formant freq", morph: "Width / shape" },
  { short: "Additive", description: "Harmonic oscillator with spectral bumps", harmonics: "Bumps", timbre: "Peak harmonic", morph: "Bump shape" },
  { short: "Wavetable", description: "8×8 wavetable banks, scanned in 2D", harmonics: "Bank", timbre: "Row", morph: "Column" },
  { short: "Chords", description: "Four-note chords from string or organ waves", harmonics: "Chord", timbre: "Inversion", morph: "Waveform" },
  { short: "Speech", description: "Formant, SAM and LPC speech synthesis", harmonics: "Synth / bank", timbre: "Formant shift", morph: "Phoneme / word" },
  { short: "Swarm", description: "Eight detuned grains of saw or sine", harmonics: "Pitch spread", timbre: "Density", morph: "Grain length" },
  { short: "Filtered noise", description: "Clocked noise through resonant filters", harmonics: "LP · BP · HP", timbre: "Clock rate", morph: "Resonance" },
  { short: "Particle", description: "Random impulses through resonant filters and reverb", harmonics: "Freq spread", timbre: "Density", morph: "Reverb ↔ reso" },
  { short: "Inharmonic string", description: "Karplus-Strong strings with dispersion", harmonics: "Inharmonicity", timbre: "Brightness", morph: "Decay" },
  { short: "Modal", description: "24-mode resonator struck by a mallet", harmonics: "Material", timbre: "Brightness", morph: "Decay" },
  { short: "Bass drum", description: "OUT: analog 808-style · AUX: synthetic 909-style", harmonics: "Attack / drive", timbre: "Tone", morph: "Decay" },
  { short: "Snare drum", description: "OUT: analog 808-style · AUX: synthetic 909-style", harmonics: "Tone ↔ noise", timbre: "Mode balance", morph: "Decay" },
  { short: "Hi-hat", description: "Metallic square/ring-mod noise through filters", harmonics: "Metal ↔ noise", timbre: "HP cutoff", morph: "Decay" }
], $o = [
  { label: "Pitched", engines: [8, 9, 10, 11, 12, 13, 14, 15] },
  { label: "Perc", engines: [16, 17, 18, 19, 20, 21, 22, 23] },
  { label: "FW 1.2", engines: [0, 1, 2, 3, 4, 5, 6, 7] }
], Mn = { amp: 0, env2: 1, env3: 2, lfo1: 3, lfo2: 4, vel: 5, key: 6, rand: 7, bend: 8, press: 9, slide: 10, modw: 11 }, Pn = { pitch: 0, harmonics: 1, timbre: 2, morph: 3, level: 4, outAux: 5, accent: 6, colour: 7, decay: 8 };
function we(e, a, t = []) {
  const l = {};
  for (const [n, i] of Object.entries(a)) l[n] = i;
  l[String(Pa(Pn.accent, Mn.vel))] = 1;
  for (const [n, i, s] of t) l[String(Pa(Pn[n], Mn[i]))] = s;
  return { format: "plaits-browser", version: 1, name: e, values: l };
}
const fl = (e, a, t, l) => ({
  [Na(0, ie.attack)]: e,
  [Na(0, ie.decay)]: a,
  [Na(0, ie.sustain)]: t,
  [Na(0, ie.release)]: l
}), Ca = 2, pt = [
  we("Init", {}),
  we(
    "Wood Block",
    { [_.engine]: 20, [_.harmonics]: 0.3, [_.timbre]: 0.7, [_.morph]: 0.35, [_.lpgMode]: Ca },
    [["harmonics", "key", 0.25], ["harmonics", "rand", 0.12], ["timbre", "vel", 0.35], ["timbre", "slide", 0.4], ["morph", "press", 0.45]]
  ),
  we(
    "Kick",
    { [_.engine]: 21, [_.harmonics]: 0.35, [_.timbre]: 0.4, [_.morph]: 0.45, [_.lpgMode]: Ca, [_.coarse]: -12 },
    [["harmonics", "vel", 0.3]]
  ),
  we(
    "Snare",
    { [_.engine]: 22, [_.harmonics]: 0.55, [_.timbre]: 0.5, [_.morph]: 0.4, [_.lpgMode]: Ca },
    [["harmonics", "slide", 0.45], ["timbre", "rand", 0.2]]
  ),
  we(
    "Hat",
    { [_.engine]: 23, [_.harmonics]: 0.7, [_.timbre]: 0.65, [_.morph]: 0.2, [_.lpgMode]: Ca, [_.coarse]: 24 },
    [["morph", "press", 0.6], ["morph", "vel", 0.15], ["timbre", "lfo1", 0.12]]
  ),
  we(
    "Pluck",
    { [_.engine]: 19, [_.harmonics]: 0.6, [_.timbre]: 0.55, [_.morph]: 0.5, [_.lpgMode]: Ca },
    [["harmonics", "slide", 0.6]]
  ),
  we(
    "FM Blip",
    {
      [_.engine]: 10,
      [_.harmonics]: 0.62,
      [_.timbre]: 0.4,
      [_.morph]: 0.3,
      [_.lpgColour]: 0.3,
      [_.lpgDecay]: 0.25,
      ...fl(2, 150, 0, 100)
    },
    [["timbre", "env2", 0.7], ["timbre", "vel", 0.25], ["pitch", "env2", 0.5], ["harmonics", "rand", 0.3]]
  ),
  we(
    "Rain",
    { [_.engine]: 18, [_.harmonics]: 0.5, [_.timbre]: 0.35, [_.morph]: 0.7, [_.lpgColour]: 0.7 },
    [["timbre", "press", 0.7], ["morph", "lfo2", 0.2]]
  ),
  we(
    "String Pad",
    {
      [_.engine]: 6,
      [_.harmonics]: 0.2,
      [_.timbre]: 0.5,
      [_.morph]: 0.4,
      ...fl(400, 800, 0.8, 1200),
      [Bi(0, oe.rate)]: 0.3
    },
    [["morph", "lfo1", 0.2], ["timbre", "press", 0.4]]
  ),
  we(
    "Talker",
    { [_.engine]: 15, [_.harmonics]: 0.75, ...fl(2, 400, 0, 150) },
    [["morph", "rand", 1], ["timbre", "slide", 0.4]]
  ),
  we(
    "Mono Bass",
    {
      [_.engine]: 0,
      [_.harmonics]: 0.4,
      [_.timbre]: 0.35,
      [_.morph]: 0.2,
      [_.voiceMode]: 2,
      [_.glide]: 60,
      [_.coarse]: -12,
      [_.lpgMode]: 1
    },
    [["timbre", "env2", 0.4], ["timbre", "vel", 0.2]]
  ),
  we("DX Bell", { [_.engine]: 2, [_.harmonics]: 0.2, [_.timbre]: 0.5, [_.morph]: 0.5, [_.lpgMode]: Ca })
], Bo = { class: "scroller" }, No = { class: "device" }, Ho = { class: "titlebar" }, jo = { class: "lbl" }, Wo = {
  key: 0,
  selected: ""
}, Ko = ["value", "selected"], Uo = {
  class: "voicedots",
  "aria-hidden": "true"
}, Go = { class: "editor" }, zo = { class: "sec" }, qo = { class: "banks" }, Jo = { class: "bl" }, Yo = ["aria-pressed", "title", "onClick"], Xo = ["title"], Qo = { class: "row spread" }, Zo = { class: "row spread" }, ef = { class: "sec" }, af = { class: "field" }, tf = { class: "field" }, lf = { class: "row" }, nf = { class: "field" }, sf = { class: "row" }, uf = { class: "row" }, rf = { class: "field" }, of = ["value"], ff = { class: "sec" }, df = {
  class: "tabs",
  role: "tablist"
}, cf = ["aria-selected", "onClick"], mf = { class: "tabbody" }, Vf = {
  key: 1,
  class: "modgrid"
}, pf = /* @__PURE__ */ fa({
  __name: "PlaitsEditor",
  setup(e) {
    const a = Ae(ta), t = le(() => a.values[_.engine]), l = le(() => An[t.value]), n = le(() => a.values[_.voiceMode] === 0), i = le(() => n.value ? a.values[_.voices] : 1), s = le(() => `${n.value ? `${a.values[_.voices]}-voice poly` : a.values[_.voiceMode] === 1 ? "Mono" : "Legato"} · ${l.value.short}`), u = le(() => pt.some((f) => f.name === a.presetName.value)), r = [["matrix", "Matrix"], ["mod", "Mod Sources"], ["int", "Internals"]];
    function d(f) {
      const m = pt[Number(f.target.value)];
      m && a.applyPreset(m);
    }
    return (f, m) => (D(), k("div", Bo, [
      S("div", No, [
        S("div", Ho, [
          m[2] || (m[2] = S("span", {
            class: "onoff",
            "aria-hidden": "true"
          }, null, -1)),
          m[3] || (m[3] = S("h1", null, "Plaits", -1)),
          S("span", jo, z(s.value), 1),
          m[4] || (m[4] = S("span", { class: "sp" }, null, -1)),
          S("select", {
            "aria-label": "Patch",
            onChange: d
          }, [
            u.value ? lt("", !0) : (D(), k("option", Wo, z(h(a).presetName.value), 1)),
            (D(!0), k(q, null, de(h(pt), (V, y) => (D(), k("option", {
              key: V.name,
              value: y,
              selected: V.name === h(a).presetName.value
            }, z(V.name), 9, Ko))), 128))
          ], 32),
          S("span", Uo, [
            (D(!0), k(q, null, de(i.value, (V) => (D(), k("i", {
              key: V,
              class: va({ on: V <= h(a).activity.value })
            }, null, 2))), 128))
          ]),
          m[5] || (m[5] = S("span", { class: "lbl" }, "MIDI", -1)),
          $(Vt, {
            id: h(_).midiMode,
            options: [[0, "MPE"], [1, "Standard"]]
          }, null, 8, ["id"]),
          S("button", {
            class: "pill",
            onClick: m[0] || (m[0] = (V) => h(a).applyPreset(h(pt)[0]))
          }, "Init")
        ]),
        S("div", Go, [
          S("section", zo, [
            S("h2", null, [
              m[6] || (m[6] = S("span", null, "Engine", -1)),
              S("span", null, z(t.value) + " / 23", 1)
            ]),
            S("div", qo, [
              (D(!0), k(q, null, de(h($o), (V) => (D(), k("div", {
                key: V.label,
                class: "bank"
              }, [
                S("span", Jo, z(V.label), 1),
                (D(!0), k(q, null, de(V.engines, (y) => (D(), k("button", {
                  key: y,
                  class: "eb",
                  "aria-pressed": y === t.value,
                  title: `${y} · ${h(An)[y].short}`,
                  onClick: (L) => h(a).set(h(_).engine, y)
                }, z(y), 9, Yo))), 128))
              ]))), 128))
            ]),
            S("div", {
              class: "engname",
              title: l.value.description
            }, [
              S("b", null, z(l.value.short), 1)
            ], 8, Xo),
            S("div", Qo, [
              $(Q, {
                id: h(_).harmonics,
                name: "Harmonics",
                sub: l.value.harmonics,
                size: "big",
                format: h(He),
                target: 1
              }, null, 8, ["id", "sub", "format"]),
              $(Q, {
                id: h(_).timbre,
                name: "Timbre",
                sub: l.value.timbre,
                size: "big",
                format: h(He),
                target: 2
              }, null, 8, ["id", "sub", "format"]),
              $(Q, {
                id: h(_).morph,
                name: "Morph",
                sub: l.value.morph,
                size: "big",
                format: h(He),
                target: 3
              }, null, 8, ["id", "sub", "format"])
            ]),
            S("div", Zo, [
              $(Q, {
                id: h(_).coarse,
                name: "Coarse",
                format: h(_r),
                target: 0,
                "ring-scale": 0.5
              }, null, 8, ["id", "format"]),
              $(Q, {
                id: h(_).fine,
                name: "Fine",
                format: h(Sr)
              }, null, 8, ["id", "format"]),
              $(Q, {
                id: h(_).outAux,
                name: "Out ⇄ Aux",
                format: h(Mr),
                target: 5,
                "ring-scale": 0.5
              }, null, 8, ["id", "format"]),
              $(Q, {
                id: h(_).level,
                name: "Level",
                format: h(wr),
                target: 4
              }, null, 8, ["id", "format"])
            ])
          ]),
          S("section", ef, [
            m[11] || (m[11] = S("h2", null, "Voice", -1)),
            S("div", af, [
              m[7] || (m[7] = S("span", { class: "lbl" }, "Note behaviour", -1)),
              $(Vt, {
                id: h(_).noteMode,
                options: [[0, "Strike"], [1, "Drone"]]
              }, null, 8, ["id"])
            ]),
            S("div", tf, [
              m[8] || (m[8] = S("span", { class: "lbl" }, "Low-pass gate", -1)),
              $(Vt, {
                id: h(_).lpgMode,
                options: [[0, "Vactrol"], [1, "Clean VCA"], [2, "Off"]]
              }, null, 8, ["id"])
            ]),
            S("div", lf, [
              $(Q, {
                id: h(_).lpgColour,
                name: "Colour",
                sub: "VCF → VCA",
                format: h(He),
                target: 7
              }, null, 8, ["id", "format"]),
              $(Q, {
                id: h(_).lpgDecay,
                name: "Decay",
                sub: "LPG tail",
                format: h(He),
                target: 8
              }, null, 8, ["id", "format"]),
              $(Q, {
                id: h(_).accent,
                name: "Accent",
                sub: "base",
                format: h(He),
                target: 6
              }, null, 8, ["id", "format"])
            ]),
            S("div", nf, [
              m[9] || (m[9] = S("span", { class: "lbl" }, "Voicing", -1)),
              $(Vt, {
                id: h(_).voiceMode,
                options: [[0, "Poly"], [1, "Mono"], [2, "Legato"]]
              }, null, 8, ["id"])
            ]),
            S("div", sf, [
              $(Cn, {
                id: h(_).voices,
                label: "Voices",
                disabled: !n.value
              }, null, 8, ["id", "disabled"]),
              $(Q, {
                id: h(_).glide,
                name: "Glide",
                curve: "pow",
                format: h(Ja)
              }, null, 8, ["id", "format"])
            ]),
            S("div", uf, [
              $(Cn, {
                id: h(_).bendRange,
                label: "Bend range"
              }, null, 8, ["id"]),
              S("div", rf, [
                m[10] || (m[10] = S("span", { class: "lbl" }, "Tempo", -1)),
                S("input", {
                  class: "num",
                  type: "number",
                  min: "20",
                  max: "300",
                  step: "1",
                  value: h(a).values[h(_).tempo],
                  "aria-label": "Tempo",
                  onChange: m[1] || (m[1] = (V) => h(a).set(h(_).tempo, Number(V.target.value)))
                }, null, 40, of)
              ])
            ])
          ]),
          S("section", ff, [
            S("div", df, [
              (D(), k(q, null, de(r, ([V, y]) => S("button", {
                key: V,
                role: "tab",
                "aria-selected": h(a).tab.value === V,
                onClick: (L) => h(a).tab.value = V
              }, z(y), 9, cf)), 64))
            ]),
            S("div", mf, [
              h(a).tab.value === "matrix" ? (D(), at(Fo, { key: 0 })) : h(a).tab.value === "mod" ? (D(), k("div", Vf, [
                (D(), k(q, null, de(["Amp", "Env 2", "Env 3"], (V, y) => $(eo, {
                  key: V,
                  index: y,
                  name: V
                }, null, 8, ["index", "name"])), 64)),
                (D(), k(q, null, de([0, 1], (V) => $(yo, {
                  key: V,
                  index: V
                }, null, 8, ["index"])), 64))
              ])) : (D(), at(oo, { key: 2 }))
            ])
          ])
        ])
      ])
    ]));
  }
});
class En extends HTMLElement {
  constructor() {
    super();
    Kt(this, "app");
    Kt(this, "store", Lr({
      parameters: (t) => this.dispatchEvent(new CustomEvent("parameters-change", {
        detail: { changes: t },
        bubbles: !0,
        composed: !0
      })),
      preset: (t) => this.dispatchEvent(new CustomEvent("preset-change", {
        detail: { state: t, values: this.store.getParameterValues() },
        bubbles: !0,
        composed: !0
      }))
    }));
    this.attachShadow({ mode: "open" });
  }
  connectedCallback() {
    if (this.app) return;
    const t = document.createElement("style");
    t.textContent = vr;
    const l = document.createElement("div");
    this.shadowRoot.replaceChildren(t, l);
    const n = this.store;
    this.app = hr({ render: () => Ku(pf) }), this.app.provide(ta, n), this.app.mount(l);
  }
  disconnectedCallback() {
    queueMicrotask(() => {
      var t;
      this.isConnected || ((t = this.app) == null || t.unmount(), this.app = void 0);
    });
  }
  getState() {
    return this.store.getState();
  }
  getParameterValues() {
    return this.store.getParameterValues();
  }
  /** Silent hydration. Accepts a PlaitsState, a value map, or JSON text. Throws on bad input without mutating. */
  loadState(t) {
    this.store.loadState(t);
  }
  /** Silent value updates; unknown ids and non-finite values are ignored. */
  setParameters(t) {
    this.store.setParameters(t);
  }
  /** Number of sounding voices, shown in the title bar. */
  set voiceActivity(t) {
    this.store.activity.value = t;
  }
  get voiceActivity() {
    return this.store.activity.value;
  }
}
function xf() {
  const e = customElements.get("plaits-editor");
  return e || (customElements.define("plaits-editor", En), En);
}
export {
  En as PlaitsEditorElement,
  xf as registerPlaitsEditor
};
