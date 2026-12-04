var ri = Object.defineProperty;
var ui = (e, t, a) => t in e ? ri(e, t, { enumerable: !0, configurable: !0, writable: !0, value: a }) : e[t] = a;
var an = (e, t, a) => ui(e, typeof t != "symbol" ? t + "" : t, a);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Fn(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const a of e.split(",")) t[a] = 1;
  return (a) => a in t;
}
const se = {}, xt = [], We = () => {
}, qs = () => !1, za = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Na = (e) => e.startsWith("onUpdate:"), de = Object.assign, Dn = (e, t) => {
  const a = e.indexOf(t);
  a > -1 && e.splice(a, 1);
}, di = Object.prototype.hasOwnProperty, K = (e, t) => di.call(e, t), B = Array.isArray, dt = (e) => Et(e) === "[object Map]", Oa = (e) => Et(e) === "[object Set]", is = (e) => Et(e) === "[object Date]", j = (e) => typeof e == "function", oe = (e) => typeof e == "string", Ge = (e) => typeof e == "symbol", J = (e) => e !== null && typeof e == "object", Xs = (e) => (J(e) || j(e)) && j(e.then) && j(e.catch), Ks = Object.prototype.toString, Et = (e) => Ks.call(e), hi = (e) => Et(e).slice(8, -1), Ws = (e) => Et(e) === "[object Object]", Rn = (e) => oe(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Xt = /* @__PURE__ */ Fn(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), ci = 1e4, ja = (e) => {
  let t = /* @__PURE__ */ Object.create(null), a = 0;
  return ((n) => {
    const s = t[n];
    return s !== void 0 ? s : (++a > ci && (t = /* @__PURE__ */ Object.create(null), a = 1), t[n] = e(n));
  });
}, fi = /-\w/g, De = /* @__PURE__ */ ja((e) => e.replace(fi, (t) => t.slice(1).toUpperCase())), mi = /\B([A-Z])/g, mt = /* @__PURE__ */ ja(
  (e) => e.replace(mi, "-$1").toLowerCase()
), Gs = /* @__PURE__ */ ja((e) => e.charAt(0).toUpperCase() + e.slice(1)), nn = /* @__PURE__ */ ja((e) => e ? `on${Gs(e)}` : ""), Ke = (e, t) => !Object.is(e, t), Sa = (e, ...t) => {
  for (let a = 0; a < e.length; a++)
    e[a](...t);
}, Zs = (e, t, a, n = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: n,
    value: a
  });
}, Un = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let os;
const qa = () => os || (os = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Xa(e) {
  if (B(e)) {
    const t = {};
    for (let a = 0; a < e.length; a++) {
      const n = e[a], s = oe(n) ? Vi(n) : Xa(n);
      if (s)
        for (const l in s)
          t[l] = s[l];
    }
    return t;
  } else if (oe(e) || J(e))
    return e;
}
const pi = /;(?![^(]*\))/g, gi = /:([^]+)/, vi = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Vi(e) {
  const t = {};
  return e.replace(vi, (a) => a.startsWith("/*") ? "" : a).split(pi).forEach((a) => {
    if (a) {
      const n = a.split(gi);
      n.length > 1 && (t[n[0].trim()] = n[1].trim());
    }
  }), t;
}
function ht(e) {
  let t = "";
  if (oe(e))
    t = e;
  else if (B(e))
    for (let a = 0; a < e.length; a++) {
      const n = ht(e[a]);
      n && (t += n + " ");
    }
  else if (J(e))
    for (const a in e)
      e[a] && (t += a + " ");
  return t.trim();
}
const bi = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", wi = /* @__PURE__ */ Fn(bi);
function Js(e) {
  return !!e || e === "";
}
function yi(e, t, a) {
  if (e.length !== t.length) return !1;
  let n = !0;
  for (let s = 0; n && s < e.length; s++)
    n = Ka(e[s], t[s], a);
  return n;
}
function rs(e, t, a) {
  if (e.size !== t.size) return !1;
  const n = Array.from(t), s = new Uint8Array(n.length);
  for (const l of e) {
    let i = -1;
    for (let o = 0; o < n.length; o++)
      if (!s[o] && Ka(l, n[o], a)) {
        i = o;
        break;
      }
    if (i < 0) return !1;
    s[i] = 1;
  }
  return !0;
}
function xi(e, t, a) {
  let n = dt(e), s = dt(t);
  if (n || s || (n = Oa(e), s = Oa(t), n || s))
    return n && s ? rs(e, t, a) : !1;
  const l = Object.keys(e).length, i = Object.keys(t).length;
  if (l !== i)
    return !1;
  for (const o in e) {
    const r = K(e, o), c = K(t, o);
    if (r && !c || !r && c || !Ka(e[o], t[o], a))
      return !1;
  }
  return ds(e) === ds(t);
}
function us(e, t, a, n) {
  a || (a = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, l] = a;
  if (s.has(e) || l.has(t))
    return s.get(e) === t && l.get(t) === e;
  s.set(e, t), l.set(t, e);
  const i = n(e, t, a);
  return s.delete(e), l.delete(t), i;
}
function Ka(e, t, a) {
  if (e === t) return !0;
  let n = is(e), s = is(t);
  return n || s ? n && s ? e.getTime() === t.getTime() : !1 : (n = Ge(e), s = Ge(t), n || s ? e === t : (n = B(e), s = B(t), n || s ? n && s ? us(e, t, a, yi) : !1 : (n = J(e), s = J(t), n || s ? !n || !s ? !1 : us(e, t, a, xi) : String(e) === String(t))));
}
function ds(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Et(e) : String(e);
}
const Ys = (e) => !!(e && e.__v_isRef === !0), W = (e) => oe(e) ? e : e == null ? "" : B(e) || J(e) && (e.toString === Ks || !j(e.toString)) ? Ys(e) ? W(e.value) : JSON.stringify(e, Qs, 2) : String(e), Qs = (e, t) => Ys(t) ? Qs(e, t.value) : dt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (a, [n, s], l) => (a[sn(n, l) + " =>"] = s, a),
    {}
  )
} : Oa(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((a) => sn(a))
} : Ge(t) ? sn(t) : J(t) && !B(t) && !Ws(t) ? String(t) : t, sn = (e, t = "") => {
  var a;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    Ge(e) ? `Symbol(${(a = e.description) != null ? a : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let me;
class ki {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && me && (me.active ? (this.parent = me, this.index = (me.scopes || (me.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let t, a;
      if (this.scopes) {
        const n = this.scopes.slice();
        for (t = 0, a = n.length; t < a; t++)
          n[t].pause();
      }
      for (t = 0, a = this.effects.length; t < a; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, a;
      if (this.scopes) {
        const s = this.scopes.slice();
        for (t = 0, a = s.length; t < a; t++)
          s[t].resume();
      }
      const n = this.effects.slice();
      for (t = 0, a = n.length; t < a; t++)
        n[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const a = me;
      try {
        return me = this, t();
      } finally {
        me = a;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = me, me = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (me === this)
        me = this.prevScope;
      else {
        let t = me;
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
      let a, n;
      for (a = 0, n = this.effects.length; a < n; a++)
        this.effects[a].stop();
      for (this.effects.length = 0, a = 0, n = this.cleanups.length; a < n; a++)
        this.cleanups[a]();
      if (this.cleanups.length = 0, this.scopes) {
        const s = this.scopes.slice();
        for (a = 0, n = s.length; a < n; a++)
          s[a].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const s = this.parent.scopes.pop();
        s && s !== this && (this.parent.scopes[this.index] = s, s.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function Si() {
  return me;
}
let ie;
const ln = /* @__PURE__ */ new WeakSet();
class el {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, me && (me.active ? me.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, ln.has(this) && (ln.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || al(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, hs(this), nl(this);
    const t = ie, a = Re;
    ie = this, Re = !0;
    try {
      return this.fn();
    } finally {
      sl(this), ie = t, Re = a, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Bn(t);
      this.deps = this.depsTail = void 0, hs(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? ln.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    kn(this) && this.run();
  }
  get dirty() {
    return kn(this);
  }
}
let tl = 0, Kt, Wt;
function al(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Wt, Wt = e;
    return;
  }
  e.next = Kt, Kt = e;
}
function In() {
  tl++;
}
function $n() {
  if (--tl > 0)
    return;
  if (Wt) {
    let t = Wt;
    for (Wt = void 0; t; ) {
      const a = t.next;
      t.next = void 0, t.flags &= -9, t = a;
    }
  }
  let e;
  for (; Kt; ) {
    let t = Kt;
    for (Kt = void 0; t; ) {
      const a = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (n) {
          e || (e = n);
        }
      t = a;
    }
  }
  if (e) throw e;
}
function nl(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function sl(e) {
  let t, a = e.depsTail, n = a;
  for (; n; ) {
    const s = n.prevDep;
    n.version === -1 ? (n === a && (a = s), Bn(n), Ai(n)) : t = n, n.dep.activeLink = n.prevActiveLink, n.prevActiveLink = void 0, n = s;
  }
  e.deps = t, e.depsTail = a;
}
function kn(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (ll(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function ll(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === aa) || (e.globalVersion = aa, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !kn(e))))
    return;
  e.flags |= 2;
  const t = e.dep, a = ie, n = Re;
  ie = e, Re = !0;
  try {
    nl(e);
    const s = e.fn(e._value);
    (t.version === 0 || Ke(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    ie = a, Re = n, sl(e), e.flags &= -3;
  }
}
function Bn(e, t = !1) {
  const { dep: a, prevSub: n, nextSub: s } = e;
  if (n && (n.nextSub = s, e.prevSub = void 0), s && (s.prevSub = n, e.nextSub = void 0), a.subs === e && (a.subs = n, !n && a.computed)) {
    a.computed.flags &= -5;
    for (let l = a.computed.deps; l; l = l.nextDep)
      Bn(l, !0);
  }
  !t && !--a.sc && a.map && a.map.delete(a.key);
}
function Ai(e) {
  const { prevDep: t, nextDep: a } = e;
  t && (t.nextDep = a, e.prevDep = void 0), a && (a.prevDep = t, e.nextDep = void 0);
}
let Re = !0;
const il = [];
function Ze() {
  il.push(Re), Re = !1;
}
function Je() {
  const e = il.pop();
  Re = e === void 0 ? !0 : e;
}
function hs(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const a = ie;
    ie = void 0;
    try {
      t();
    } finally {
      ie = a;
    }
  }
}
let aa = 0;
class Ti {
  constructor(t, a) {
    this.sub = t, this.dep = a, this.version = a.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class zn {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!ie || !Re || ie === this.computed)
      return;
    let a = this.activeLink;
    if (a === void 0 || a.sub !== ie)
      a = this.activeLink = new Ti(ie, this), ie.deps ? (a.prevDep = ie.depsTail, ie.depsTail.nextDep = a, ie.depsTail = a) : ie.deps = ie.depsTail = a, ol(a);
    else if (a.version === -1 && (a.version = this.version, a.nextDep)) {
      const n = a.nextDep;
      n.prevDep = a.prevDep, a.prevDep && (a.prevDep.nextDep = n), a.prevDep = ie.depsTail, a.nextDep = void 0, ie.depsTail.nextDep = a, ie.depsTail = a, ie.deps === a && (ie.deps = n);
    }
    return a;
  }
  trigger(t) {
    this.version++, aa++, this.notify(t);
  }
  notify(t) {
    In();
    try {
      for (let a = this.subs; a; a = a.prevSub)
        a.sub.notify() && a.sub.dep.notify();
    } finally {
      $n();
    }
  }
}
function ol(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let n = t.deps; n; n = n.nextDep)
        ol(n);
    }
    const a = e.dep.subs;
    a !== e && (e.prevSub = a, a && (a.nextSub = e)), e.dep.subs = e;
  }
}
const Sn = /* @__PURE__ */ new WeakMap(), St = /* @__PURE__ */ Symbol(
  ""
), An = /* @__PURE__ */ Symbol(
  ""
), na = /* @__PURE__ */ Symbol(
  ""
);
function ge(e, t, a) {
  if (Re && ie) {
    let n = Sn.get(e);
    n || Sn.set(e, n = /* @__PURE__ */ new Map());
    let s = n.get(a);
    s || (n.set(a, s = new zn()), s.map = n, s.key = a), s.track();
  }
}
function st(e, t, a, n, s, l) {
  const i = Sn.get(e);
  if (!i) {
    aa++;
    return;
  }
  const o = (r) => {
    r && r.trigger();
  };
  if (In(), t === "clear")
    i.forEach(o);
  else {
    const r = B(e), c = r && Rn(a);
    if (r && a === "length") {
      const d = Number(n);
      i.forEach((p, _) => {
        (_ === "length" || _ === na || !Ge(_) && _ >= d) && o(p);
      });
    } else
      switch ((a !== void 0 || i.has(void 0)) && o(i.get(a)), c && o(i.get(na)), t) {
        case "add":
          r ? c && o(i.get("length")) : (o(i.get(St)), dt(e) && o(i.get(An)));
          break;
        case "delete":
          r || (o(i.get(St)), dt(e) && o(i.get(An)));
          break;
        case "set":
          dt(e) && o(i.get(St));
          break;
      }
  }
  $n();
}
function Mt(e) {
  const t = /* @__PURE__ */ Z(e);
  return t === e || (ge(t, "iterate", na), /* @__PURE__ */ Ce(e)) ? t : /* @__PURE__ */ Ye(e) ? /* @__PURE__ */ ct(e) ? t.map((a) => ft(Le(a))) : t.map(ft) : t.map(Le);
}
function Wa(e) {
  return ge(e = /* @__PURE__ */ Z(e), "iterate", na), e;
}
function Ne(e, t) {
  return /* @__PURE__ */ Ye(e) ? ft(/* @__PURE__ */ ct(e) ? Le(t) : t) : Le(t);
}
const _i = {
  __proto__: null,
  [Symbol.iterator]() {
    return on(this, Symbol.iterator, (e) => Ne(this, e));
  },
  concat(...e) {
    return Mt(this).concat(
      ...e.map((t) => B(t) ? Mt(t) : t)
    );
  },
  entries() {
    return on(this, "entries", (e) => (e[1] = Ne(this, e[1]), e));
  },
  every(e, t) {
    return tt(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return tt(
      this,
      "filter",
      e,
      t,
      (a) => a.map((n) => Ne(this, n)),
      arguments
    );
  },
  find(e, t) {
    return tt(
      this,
      "find",
      e,
      t,
      (a) => Ne(this, a),
      arguments
    );
  },
  findIndex(e, t) {
    return tt(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return tt(
      this,
      "findLast",
      e,
      t,
      (a) => Ne(this, a),
      arguments
    );
  },
  findLastIndex(e, t) {
    return tt(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return tt(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return rn(this, "includes", e);
  },
  indexOf(...e) {
    return rn(this, "indexOf", e);
  },
  join(e) {
    return Mt(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return rn(this, "lastIndexOf", e);
  },
  map(e, t) {
    return tt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Ut(this, "pop");
  },
  push(...e) {
    return Ut(this, "push", e);
  },
  reduce(e, ...t) {
    return fs(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return fs(this, "reduceRight", e, t);
  },
  shift() {
    return Ut(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return tt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Ut(this, "splice", e);
  },
  toReversed() {
    return Mt(this).toReversed();
  },
  toSorted(e) {
    return Mt(this).toSorted(e);
  },
  toSpliced(...e) {
    return Mt(this).toSpliced(...e);
  },
  unshift(...e) {
    return Ut(this, "unshift", e);
  },
  values() {
    return on(this, "values", (e) => Ne(this, e));
  }
};
function on(e, t, a) {
  const n = Wa(e), s = n[t], l = s.call(n);
  if (n !== e && !/* @__PURE__ */ Ce(e)) {
    if (l[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(l));
      return i.next = () => cs(l.next(), a), s !== rl[t] && Object.defineProperties(i, {
        return: {
          get() {
            const o = l.return;
            return typeof o == "function" ? o.bind(l) : o;
          }
        },
        throw: {
          get() {
            const o = l.throw;
            return typeof o == "function" ? o.bind(l) : o;
          }
        }
      }), i;
    }
    l._next = l.next, l.next = () => cs(l._next(), a);
  }
  return l;
}
function cs(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const rl = Array.prototype;
function tt(e, t, a, n, s, l) {
  const i = Wa(e), o = i !== e && !/* @__PURE__ */ Ce(e), r = i[t];
  if (r !== rl[t]) {
    const p = r.apply(e, l);
    return o ? Le(p) : p;
  }
  let c = a;
  i !== e && (o ? c = function(p, _) {
    return a.call(this, Ne(e, p), _, e);
  } : a.length > 2 && (c = function(p, _) {
    return a.call(this, p, _, e);
  }));
  const d = r.call(i, c, n);
  return o && s ? s(d) : d;
}
function fs(e, t, a, n) {
  const s = Wa(e), l = s !== e && !/* @__PURE__ */ Ce(e);
  let i = a, o = !1;
  s !== e && (l ? (o = n.length === 0, i = function(c, d, p) {
    return o && (o = !1, c = Ne(e, c)), a.call(this, c, Ne(e, d), p, e);
  }) : a.length > 3 && (i = function(c, d, p) {
    return a.call(this, c, d, p, e);
  }));
  const r = s[t](i, ...n);
  return o ? Ne(e, r) : r;
}
function rn(e, t, a) {
  const n = /* @__PURE__ */ Z(e);
  ge(n, "iterate", na);
  const s = n[t](...a);
  return (s === -1 || s === !1) && /* @__PURE__ */ qn(a[0]) ? (a[0] = /* @__PURE__ */ Z(a[0]), n[t](...a)) : s;
}
function Ut(e, t, a = []) {
  Ze(), In();
  const n = (/* @__PURE__ */ Z(e))[t].apply(e, a);
  return $n(), Je(), n;
}
const Mi = /* @__PURE__ */ Fn("__proto__,__v_isRef,__isVue"), ul = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(Ge)
);
function Oi(e) {
  Ge(e) || (e = String(e));
  const t = /* @__PURE__ */ Z(this);
  return ge(t, "has", e), t.hasOwnProperty(e);
}
class dl {
  constructor(t = !1, a = !1) {
    this._isReadonly = t, this._isShallow = a;
  }
  get(t, a, n) {
    if (a === "__v_skip") return t.__v_skip;
    const s = this._isReadonly, l = this._isShallow;
    if (a === "__v_isReactive")
      return !s;
    if (a === "__v_isReadonly")
      return s;
    if (a === "__v_isShallow")
      return l;
    if (a === "__v_raw")
      return n === (s ? l ? Ii : ml : l ? fl : cl).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(n) ? t : void 0;
    const i = B(t);
    if (!s) {
      let r;
      if (i && (r = _i[a]))
        return r;
      if (a === "hasOwnProperty")
        return Oi;
    }
    const o = Reflect.get(
      t,
      a,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ ve(t) ? t : n
    );
    if ((Ge(a) ? ul.has(a) : Mi(a)) || (s || ge(t, "get", a), l))
      return o;
    if (/* @__PURE__ */ ve(o)) {
      const r = i && Rn(a) ? o : o.value;
      return s && J(r) ? /* @__PURE__ */ _n(r) : r;
    }
    return J(o) ? s ? /* @__PURE__ */ _n(o) : /* @__PURE__ */ Ga(o) : o;
  }
}
class hl extends dl {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, a, n, s) {
    let l = t[a];
    const i = B(t) && Rn(a);
    if (!this._isShallow) {
      const c = /* @__PURE__ */ Ye(l);
      if (!/* @__PURE__ */ Ce(n) && !/* @__PURE__ */ Ye(n) && (l = /* @__PURE__ */ Z(l), n = /* @__PURE__ */ Z(n)), !i && /* @__PURE__ */ ve(l) && !/* @__PURE__ */ ve(n))
        return c || (l.value = n), !0;
    }
    const o = i ? Number(a) < t.length : K(t, a), r = Reflect.set(
      t,
      a,
      n,
      /* @__PURE__ */ ve(t) ? t : s
    );
    return t === /* @__PURE__ */ Z(s) && r && (o ? Ke(n, l) && st(t, "set", a, n) : st(t, "add", a, n)), r;
  }
  deleteProperty(t, a) {
    const n = K(t, a);
    t[a];
    const s = Reflect.deleteProperty(t, a);
    return s && n && st(t, "delete", a, void 0), s;
  }
  has(t, a) {
    const n = Reflect.has(t, a);
    return (!Ge(a) || !ul.has(a)) && ge(t, "has", a), n;
  }
  ownKeys(t) {
    return ge(
      t,
      "iterate",
      B(t) ? "length" : St
    ), Reflect.ownKeys(t);
  }
}
class Ci extends dl {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, a) {
    return !0;
  }
  deleteProperty(t, a) {
    return !0;
  }
}
const Li = /* @__PURE__ */ new hl(), Pi = /* @__PURE__ */ new Ci(), Hi = /* @__PURE__ */ new hl(!0);
const Tn = (e) => e, ga = (e) => Reflect.getPrototypeOf(e);
function Ei(e, t, a) {
  return function(...n) {
    const s = this.__v_raw, l = /* @__PURE__ */ Z(s), i = dt(l), o = e === "entries" || e === Symbol.iterator && i, r = e === "keys" && i, c = s[e](...n), d = a ? Tn : t ? ft : Le;
    return !t && ge(
      l,
      "iterate",
      r ? An : St
    ), de(
      // inheriting all iterator properties
      Object.create(c),
      {
        // iterator protocol
        next() {
          const { value: p, done: _ } = c.next();
          return _ ? { value: p, done: _ } : {
            value: o ? [d(p[0]), d(p[1])] : d(p),
            done: _
          };
        }
      }
    );
  };
}
function va(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Fi(e, t) {
  const a = {
    get(s) {
      const l = this.__v_raw, i = /* @__PURE__ */ Z(l), o = /* @__PURE__ */ Z(s);
      e || (Ke(s, o) && ge(i, "get", s), ge(i, "get", o));
      const { has: r } = ga(i), c = t ? Tn : e ? ft : Le;
      if (r.call(i, s))
        return c(l.get(s));
      if (r.call(i, o))
        return c(l.get(o));
      l !== i && l.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && ge(/* @__PURE__ */ Z(s), "iterate", St), s.size;
    },
    has(s) {
      const l = this.__v_raw, i = /* @__PURE__ */ Z(l), o = /* @__PURE__ */ Z(s);
      return e || (Ke(s, o) && ge(i, "has", s), ge(i, "has", o)), s === o ? l.has(s) : l.has(s) || l.has(o);
    },
    forEach(s, l) {
      const i = this, o = i.__v_raw, r = /* @__PURE__ */ Z(o), c = t ? Tn : e ? ft : Le;
      return !e && ge(r, "iterate", St), o.forEach((d, p) => s.call(l, c(d), c(p), i));
    }
  };
  return de(
    a,
    e ? {
      add: va("add"),
      set: va("set"),
      delete: va("delete"),
      clear: va("clear")
    } : {
      add(s) {
        const l = /* @__PURE__ */ Z(this), i = ga(l), o = /* @__PURE__ */ Z(s), r = !t && !/* @__PURE__ */ Ce(s) && !/* @__PURE__ */ Ye(s) ? o : s;
        return i.has.call(l, r) || Ke(s, r) && i.has.call(l, s) || Ke(o, r) && i.has.call(l, o) || (l.add(r), st(l, "add", r, r)), this;
      },
      set(s, l) {
        !t && !/* @__PURE__ */ Ce(l) && !/* @__PURE__ */ Ye(l) && (l = /* @__PURE__ */ Z(l));
        const i = /* @__PURE__ */ Z(this), { has: o, get: r } = ga(i);
        let c = o.call(i, s);
        c || (s = /* @__PURE__ */ Z(s), c = o.call(i, s));
        const d = r.call(i, s);
        return i.set(s, l), c ? Ke(l, d) && st(i, "set", s, l) : st(i, "add", s, l), this;
      },
      delete(s) {
        const l = /* @__PURE__ */ Z(this), { has: i, get: o } = ga(l);
        let r = i.call(l, s);
        r || (s = /* @__PURE__ */ Z(s), r = i.call(l, s)), o && o.call(l, s);
        const c = l.delete(s);
        return r && st(l, "delete", s, void 0), c;
      },
      clear() {
        const s = /* @__PURE__ */ Z(this), l = s.size !== 0, i = s.clear();
        return l && st(
          s,
          "clear",
          void 0,
          void 0
        ), i;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((s) => {
    a[s] = Ei(s, e, t);
  }), a;
}
function Nn(e, t) {
  const a = Fi(e, t);
  return (n, s, l) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? n : Reflect.get(
    K(a, s) && s in n ? a : n,
    s,
    l
  );
}
const Di = {
  get: /* @__PURE__ */ Nn(!1, !1)
}, Ri = {
  get: /* @__PURE__ */ Nn(!1, !0)
}, Ui = {
  get: /* @__PURE__ */ Nn(!0, !1)
};
const cl = /* @__PURE__ */ new WeakMap(), fl = /* @__PURE__ */ new WeakMap(), ml = /* @__PURE__ */ new WeakMap(), Ii = /* @__PURE__ */ new WeakMap();
function $i(e) {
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
function Ga(e) {
  return /* @__PURE__ */ Ye(e) ? e : jn(
    e,
    !1,
    Li,
    Di,
    cl
  );
}
// @__NO_SIDE_EFFECTS__
function Bi(e) {
  return jn(
    e,
    !1,
    Hi,
    Ri,
    fl
  );
}
// @__NO_SIDE_EFFECTS__
function _n(e) {
  return jn(
    e,
    !0,
    Pi,
    Ui,
    ml
  );
}
function jn(e, t, a, n, s) {
  if (!J(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const l = s.get(e);
  if (l)
    return l;
  const i = $i(hi(e));
  if (i === 0)
    return e;
  const o = new Proxy(
    e,
    i === 2 ? n : a
  );
  return s.set(e, o), o;
}
// @__NO_SIDE_EFFECTS__
function ct(e) {
  return /* @__PURE__ */ Ye(e) ? /* @__PURE__ */ ct(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Ye(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Ce(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function qn(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Z(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Z(t) : e;
}
function zi(e) {
  return !K(e, "__v_skip") && Object.isExtensible(e) && Zs(e, "__v_skip", !0), e;
}
const Le = (e) => J(e) ? /* @__PURE__ */ Ga(e) : e, ft = (e) => J(e) ? /* @__PURE__ */ _n(e) : e;
// @__NO_SIDE_EFFECTS__
function ve(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Ae(e) {
  return Ni(e, !1);
}
function Ni(e, t) {
  return /* @__PURE__ */ ve(e) ? e : new ji(e, t);
}
class ji {
  constructor(t, a) {
    this.dep = new zn(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = a ? t : /* @__PURE__ */ Z(t), this._value = a ? t : Le(t), this.__v_isShallow = a;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const a = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ Ce(t) || /* @__PURE__ */ Ye(t);
    t = n ? t : /* @__PURE__ */ Z(t), Ke(t, a) && (this._rawValue = t, this._value = n ? t : Le(t), this.dep.trigger());
  }
}
function m(e) {
  return /* @__PURE__ */ ve(e) ? e.value : e;
}
const qi = {
  get: (e, t, a) => t === "__v_raw" ? e : m(Reflect.get(e, t, a)),
  set: (e, t, a, n) => {
    const s = e[t];
    return /* @__PURE__ */ ve(s) && !/* @__PURE__ */ ve(a) ? (s.value = a, !0) : Reflect.set(e, t, a, n);
  }
};
function pl(e) {
  return /* @__PURE__ */ ct(e) ? e : new Proxy(e, qi);
}
class Xi {
  constructor(t, a, n) {
    this.fn = t, this.setter = a, this._value = void 0, this.dep = new zn(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = aa - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !a, this.isSSR = n;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    ie !== this)
      return al(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return ll(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Ki(e, t, a = !1) {
  let n, s;
  return j(e) ? n = e : (n = e.get, s = e.set), new Xi(n, s, a);
}
const Va = {}, Ca = /* @__PURE__ */ new WeakMap();
let yt;
function Wi(e, t = !1, a = yt) {
  if (a) {
    let n = Ca.get(a);
    n || Ca.set(a, n = []), n.push(e);
  }
}
function Gi(e, t, a = se) {
  const { immediate: n, deep: s, once: l, scheduler: i, augmentJob: o, call: r } = a, c = (H) => s ? H : /* @__PURE__ */ Ce(H) || s === !1 || s === 0 ? lt(H, 1) : lt(H);
  let d, p, _, v, T = !1, f = !1;
  if (/* @__PURE__ */ ve(e) ? (p = () => e.value, T = /* @__PURE__ */ Ce(e)) : /* @__PURE__ */ ct(e) ? (p = () => c(e), T = !0) : B(e) ? (f = !0, T = e.some((H) => /* @__PURE__ */ ct(H) || /* @__PURE__ */ Ce(H)), p = () => e.map((H) => {
    if (/* @__PURE__ */ ve(H))
      return H.value;
    if (/* @__PURE__ */ ct(H))
      return c(H);
    if (j(H))
      return r ? r(H, 2) : H();
  })) : j(e) ? t ? p = r ? () => r(e, 2) : e : p = () => {
    if (_) {
      Ze();
      try {
        _();
      } finally {
        Je();
      }
    }
    const H = yt;
    yt = d;
    try {
      return r ? r(e, 3, [v]) : e(v);
    } finally {
      yt = H;
    }
  } : p = We, t && s) {
    const H = p, q = s === !0 ? 1 / 0 : s;
    p = () => lt(H(), q);
  }
  const x = Si(), b = () => {
    d.stop(), x && x.active && Dn(x.effects, d);
  };
  if (l && t) {
    const H = t;
    t = (...q) => {
      try {
        return H(...q);
      } finally {
        b();
      }
    };
  }
  let C = f ? new Array(e.length).fill(Va) : Va;
  const z = (H) => {
    if (!(!(d.flags & 1) || !d.dirty && !H))
      if (t) {
        const q = d.run();
        if (H || s || T || (f ? q.some((xe, E) => Ke(xe, C[E])) : Ke(q, C))) {
          const xe = yt;
          Ze();
          try {
            _ && _(), yt = d;
            const E = [
              q,
              // pass undefined as the old value when it's changed for the first time
              C === Va ? void 0 : f && C[0] === Va ? [] : C,
              v
            ];
            C = q, r ? r(t, 3, E) : (
              // @ts-expect-error
              t(...E)
            );
          } finally {
            yt = xe, Je();
          }
        }
      } else
        d.run();
  };
  return o && o(z), d = new el(p), d.scheduler = i ? () => i(z, !1) : z, v = (H) => Wi(H, !1, d), _ = d.onStop = () => {
    const H = Ca.get(d);
    if (H) {
      if (r)
        r(H, 4);
      else
        for (const q of H) q();
      Ca.delete(d);
    }
  }, t ? n ? z(!0) : C = d.run() : i ? i(z.bind(null, !0), !0) : d.run(), b.pause = d.pause.bind(d), b.resume = d.resume.bind(d), b.stop = b, b;
}
function lt(e, t = 1 / 0, a) {
  if (t <= 0 || !J(e) || e.__v_skip || (a = a || /* @__PURE__ */ new Map(), (a.get(e) || 0) >= t))
    return e;
  if (a.set(e, t), t--, /* @__PURE__ */ ve(e))
    lt(e.value, t, a);
  else if (B(e))
    for (let n = 0; n < e.length; n++)
      lt(e[n], t, a);
  else if (Oa(e) || dt(e))
    e.forEach((n) => {
      lt(n, t, a);
    });
  else if (Ws(e)) {
    for (const n in e)
      lt(e[n], t, a);
    for (const n of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, n) && lt(e[n], t, a);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function ha(e, t, a, n) {
  try {
    return n ? e(...n) : e();
  } catch (s) {
    Za(s, t, a);
  }
}
function Ue(e, t, a, n) {
  if (j(e)) {
    const s = ha(e, t, a, n);
    return s && Xs(s) && s.catch((l) => {
      Za(l, t, a, void 0, !0);
    }), s;
  }
  if (B(e)) {
    const s = [];
    for (let l = 0; l < e.length; l++)
      s.push(Ue(e[l], t, a, n));
    return s;
  }
}
function Za(e, t, a, n = !0, s = !1) {
  const l = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: o } = t && t.appContext.config || se;
  if (t) {
    let r = t.parent;
    const c = t.proxy, d = `https://vuejs.org/error-reference/#runtime-${a}`;
    for (; r; ) {
      const p = r.ec;
      if (p && !r.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || r.scope.active)) {
        for (let _ = 0; _ < p.length; _++)
          if (p[_](e, c, d) === !1)
            return;
      }
      r = r.parent;
    }
    if (i) {
      Ze(), ha(i, null, 10, [
        e,
        c,
        d
      ]), Je();
      return;
    }
  }
  Zi(e, a, l, n, o);
}
function Zi(e, t, a, n = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const we = [];
let Fe = -1;
const je = [];
let ut = null, Ct = 0;
const gl = /* @__PURE__ */ Promise.resolve();
let La = null;
function Xn(e) {
  const t = La || gl;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Ji(e) {
  let t = Fe + 1, a = we.length;
  for (; t < a; ) {
    const n = t + a >>> 1, s = we[n], l = sa(s);
    l < e || l === e && s.flags & 2 ? t = n + 1 : a = n;
  }
  return t;
}
function Kn(e) {
  if (!(e.flags & 1)) {
    const t = sa(e), a = we[we.length - 1];
    !a || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= sa(a) ? we.push(e) : we.splice(Ji(t), 0, e), e.flags |= 1, vl();
  }
}
function vl() {
  La || (La = gl.then(wl));
}
function Yi(e) {
  if (!B(e))
    ut && e.id === -1 ? ut.splice(Ct + 1, 0, e) : e.flags & 1 || (je.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      je.push(e[t]);
  vl();
}
function Vl(e, t, a, n = Fe + 1) {
  for (; n < we.length; n++) {
    const s = we[n];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      we.splice(n, 1), n = e ? n - 1 : Fe, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function bl(e, t, a = 0) {
  if (je.length) {
    let n = je, s = 0;
    if (t) {
      n = [];
      for (let i = 0; i < je.length; i++) {
        const o = je[i];
        (o.i !== void 0 ? !o.i || o.i.uid < a : t.has(o)) ? je[s++] = o : n.push(o);
      }
    }
    const l = [...new Set(n)].sort((i, o) => sa(i) - sa(o));
    if (je.length = s, ut) {
      for (let i = 0; i < l.length; i++)
        ut.push(l[i]);
      return;
    }
    for (ut = l, Ct = 0; Ct < ut.length; Ct++) {
      const i = ut[Ct];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    ut = null, Ct = 0;
  }
}
let un = !1;
function Qi(e, t) {
  if (un) {
    e();
    return;
  }
  const a = t === void 0 ? void 0 : new Set(je);
  e(), un = !0;
  try {
    Vl(void 0, t), bl(void 0, a, t);
  } finally {
    un = !1;
  }
}
const sa = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function wl(e) {
  try {
    for (Fe = 0; Fe < we.length; Fe++) {
      const t = we[Fe];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), ha(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Fe < we.length; Fe++) {
      const t = we[Fe];
      t && (t.flags &= -2);
    }
    Fe = -1, we.length = 0, bl(), La = null, (we.length || je.length) && wl();
  }
}
let Oe = null, yl = null;
function Pa(e) {
  const t = Oe;
  return Oe = e, yl = e && e.type.__scopeId || null, t;
}
function eo(e, t = Oe, a) {
  if (!t || e._n)
    return e;
  const n = (...s) => {
    n._d && Fa(-1);
    const l = Pa(t), i = At.length;
    let o;
    try {
      o = e(...s);
    } finally {
      for (let r = At.length; r > i; r--) ql();
      Pa(l), n._d && Fa(1);
    }
    return o;
  };
  return n._n = !0, n._c = !0, n._d = !0, n;
}
function xl(e, t) {
  if (Oe === null)
    return e;
  const a = en(Oe), n = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    let [l, i, o, r = se] = t[s];
    l && (j(l) && (l = {
      mounted: l,
      updated: l
    }), l.deep && lt(i), n.push({
      dir: l,
      instance: a,
      value: i,
      oldValue: void 0,
      arg: o,
      modifiers: r
    }));
  }
  return e;
}
function bt(e, t, a, n) {
  let s = e;
  if (n === "beforeMount")
    e._mount = e;
  else if (n === "beforeUpdate") {
    const o = t && t._mount;
    o && (o._latest = e, e._mount = o);
  } else if (n === "mounted") {
    const o = e._latest;
    e._mount = e._latest = void 0, o && (s = o, o._mount = void 0);
  }
  const l = s.dirs, i = t && t.dirs;
  for (let o = 0; o < l.length; o++) {
    let r = l[o];
    i ? r.oldValue = i[o].value : n === "mounted" && r.oldValue !== void 0 && (r = de({}, r, { oldValue: void 0 }));
    let c = r.dir[n];
    c && (Ze(), Ue(c, a, 8, [
      e.el,
      r,
      s,
      t
    ]), Je());
  }
}
function to(e, t) {
  if (ye) {
    let a = ye.provides;
    const n = ye.parent && ye.parent.provides;
    n === a && (a = ye.provides = Object.create(n)), a[e] = t;
  }
}
function _e(e, t, a = !1) {
  const n = tr();
  if (n || Pt) {
    let s = Pt ? Pt._context.provides : n ? n.parent == null || n.ce ? n.vnode.appContext && n.vnode.appContext.provides : n.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return a && j(t) ? t.call(n && n.proxy) : t;
  }
}
const ao = /* @__PURE__ */ Symbol.for("v-scx"), no = () => _e(ao);
function dn(e, t, a) {
  return kl(e, t, a);
}
function kl(e, t, a = se) {
  const { immediate: n, deep: s, flush: l, once: i } = a, o = de({}, a), r = t && n || !t && l !== "post";
  let c;
  if (da) {
    if (l === "sync") {
      const v = no();
      c = v.__watcherHandles || (v.__watcherHandles = []);
    } else if (!r) {
      const v = () => {
      };
      return v.stop = We, v.resume = We, v.pause = We, v;
    }
  }
  const d = ye;
  o.call = (v, T, f) => Ue(v, d, T, f);
  let p = !1;
  l === "post" ? o.scheduler = (v) => {
    v.i = d, be(v, d && d.suspense);
  } : l !== "sync" && (p = !0, o.scheduler = (v, T) => {
    T ? v() : Kn(v);
  }), o.augmentJob = (v) => {
    t && (v.flags |= 4), p && (v.flags |= 2, d && (v.id = d.uid, v.i = d));
  };
  const _ = Gi(e, t, o);
  return da && (c ? c.push(_) : r && _()), _;
}
function so(e, t, a) {
  const n = this.proxy, s = oe(e) ? e.includes(".") ? Sl(n, e) : () => n[e] : e.bind(n, n);
  let l;
  j(t) ? l = t : (l = t.handler, a = t);
  const i = ca(this), o = kl(s, l.bind(n), a);
  return i(), o;
}
function Sl(e, t) {
  const a = t.split(".");
  return () => {
    let n = e;
    for (let s = 0; s < a.length && n; s++)
      n = n[a[s]];
    return n;
  };
}
const lo = /* @__PURE__ */ Symbol("_vte"), Ja = (e) => e.__isTeleport, hn = /* @__PURE__ */ Symbol("_leaveCb");
function io(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const a of e)
      if (a.type !== Ie) {
        t = a;
        break;
      }
  }
  return t;
}
function Al(e) {
  if (!Wn(e))
    return Ja(e.type) && e.children ? io(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: a } = e;
  if (a) {
    if (t & 16)
      return a[0];
    if (t & 32 && j(a.default))
      return a.default();
  }
}
function Gt(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const a = e.component.subTree;
    Gt(
      Ja(a.type) && Al(a) || a,
      t
    );
  } else if (e.shapeFlag & 128) {
    const a = e.suspense;
    if (a) {
      const n = a.isHydrating ? a.pendingBranch : a.activeBranch;
      n && Gt(n, t.clone(n));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === G && B(e.children)) {
    const a = Pl(e.children, !1);
    a && Gt(a, t);
  }
}
function Mn(e) {
  if (e.component)
    return Mn(e.component.subTree);
  if (e.type === G) {
    const t = B(e.children) && Pl(e.children, !1);
    return t ? Mn(t) : void 0;
  }
  if (e.type !== Ie)
    return e;
}
// @__NO_SIDE_EFFECTS__
function it(e, t) {
  return j(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    de({ name: e.name }, t, { setup: e })
  ) : e;
}
function Tl(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function ms(e, t) {
  let a;
  return !!((a = Object.getOwnPropertyDescriptor(e, t)) && !a.configurable);
}
const Ha = /* @__PURE__ */ new WeakMap();
function Zt(e, t, a, n, s = !1) {
  if (B(e)) {
    e.forEach(
      (f, x) => Zt(
        f,
        t && (B(t) ? t[x] : t),
        a,
        n,
        s
      )
    );
    return;
  }
  if (Jt(n) && !s) {
    n.shapeFlag & 512 && n.type.__asyncResolved && n.component.subTree.component && Zt(e, t, a, n.component.subTree);
    return;
  }
  const l = n.shapeFlag & 4 ? en(n.component) : n.el, i = s ? null : l, { i: o, r } = e, c = t && t.r, d = o.refs === se ? o.refs = {} : o.refs, p = o.setupState, _ = /* @__PURE__ */ Z(p), v = p === se ? qs : (f) => ms(d, f) ? !1 : K(_, f), T = (f, x) => !(x && ms(d, x));
  if (c != null && c !== r) {
    if (ps(t), oe(c))
      d[c] = null, v(c) && (p[c] = null);
    else if (/* @__PURE__ */ ve(c)) {
      const f = t;
      T(c, f.k) && (c.value = null), f.k && (d[f.k] = null);
    }
  }
  if (j(r))
    ha(r, o, 12, [i, d]);
  else {
    const f = oe(r), x = /* @__PURE__ */ ve(r);
    if (f || x) {
      const b = () => {
        if (e.f) {
          const C = f ? v(r) ? p[r] : d[r] : T() || !e.k ? r.value : d[e.k];
          if (s)
            B(C) && Dn(C, l);
          else if (B(C))
            C.includes(l) || C.push(l);
          else if (f)
            d[r] = [l], v(r) && (p[r] = d[r]);
          else {
            const z = [l];
            T(r, e.k) && (r.value = z), e.k && (d[e.k] = z);
          }
        } else f ? (d[r] = i, v(r) && (p[r] = i)) : x && (T(r, e.k) && (r.value = i), e.k && (d[e.k] = i));
      };
      if (i) {
        const C = () => {
          b(), Ha.delete(e);
        };
        C.id = -1, Ha.set(e, C), be(C, a);
      } else
        ps(e), b();
    }
  }
}
function ps(e) {
  const t = Ha.get(e);
  t && (t.flags |= 8, Ha.delete(e));
}
qa().requestIdleCallback;
qa().cancelIdleCallback;
const Jt = (e) => !!e.type.__asyncLoader, Wn = (e) => e.type.__isKeepAlive;
function oo(e, t) {
  _l(e, "a", t);
}
function ro(e, t) {
  _l(e, "da", t);
}
function _l(e, t, a = ye) {
  const n = e.__wdc || (e.__wdc = () => {
    let s = a;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (la(t, n, a), a) {
    let s = a.parent;
    for (; s && s.parent; )
      Wn(s.parent.vnode) && uo(n, t, a, s), s = s.parent;
  }
}
function uo(e, t, a, n) {
  const s = la(
    t,
    e,
    n,
    !0
    /* prepend */
  ), l = la(
    "um",
    () => Dn(n[t], s),
    a
  );
  l.flags = 16;
}
function la(e, t, a = ye, n = !1) {
  if (a) {
    const s = a[e] || (a[e] = []), l = t.__weh || (t.__weh = (...i) => {
      Ze();
      const o = ca(a), r = Ue(t, a, e, i);
      return o(), Je(), r;
    });
    return n ? s.unshift(l) : s.push(l), l;
  }
}
const ot = (e) => (t, a = ye) => {
  (!da || e === "sp") && la(e, (...n) => t(...n), a);
}, ho = ot("bm"), co = ot("m"), fo = ot(
  "bu"
), mo = ot("u"), po = ot(
  "bum"
), go = ot("um"), vo = ot(
  "sp"
), Vo = ot("rtg"), bo = ot("rtc");
function wo(e, t = ye) {
  la("ec", e, t);
}
const yo = /* @__PURE__ */ Symbol.for("v-ndc");
function pe(e, t, a, n) {
  let s;
  const l = a, i = B(e);
  if (i || oe(e)) {
    const o = i && /* @__PURE__ */ ct(e);
    let r = !1, c = !1;
    o && (r = !/* @__PURE__ */ Ce(e), c = /* @__PURE__ */ Ye(e), e = Wa(e)), s = new Array(e.length);
    for (let d = 0, p = e.length; d < p; d++)
      s[d] = t(
        r ? c ? ft(Le(e[d])) : Le(e[d]) : e[d],
        d,
        void 0,
        l
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      s = [];
    else {
      s = new Array(e);
      for (let o = 0; o < e; o++)
        s[o] = t(o + 1, o, void 0, l);
    }
  else if (J(e))
    if (e[Symbol.iterator])
      s = Array.from(
        e,
        (o, r) => t(o, r, void 0, l)
      );
    else {
      const o = Object.keys(e);
      s = new Array(o.length);
      for (let r = 0, c = o.length; r < c; r++) {
        const d = o[r];
        s[r] = t(e[d], d, r, l);
      }
    }
  else
    s = [];
  return s;
}
const On = (e) => e ? Gl(e) ? en(e) : On(e.parent) : null, Yt = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ de(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => On(e.parent),
    $root: (e) => On(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Ol(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Kn(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Xn.bind(e.proxy)),
    $watch: (e) => so.bind(e)
  })
), cn = (e, t) => e !== se && !e.__isScriptSetup && K(e, t), xo = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: a, setupState: n, data: s, props: l, accessCache: i, type: o, appContext: r } = e;
    if (t[0] !== "$") {
      const _ = i[t];
      if (_ !== void 0)
        switch (_) {
          case 1:
            return n[t];
          case 2:
            return s[t];
          case 4:
            return a[t];
          case 3:
            return l[t];
        }
      else {
        if (cn(n, t))
          return i[t] = 1, n[t];
        if (s !== se && K(s, t))
          return i[t] = 2, s[t];
        if (K(l, t))
          return i[t] = 3, l[t];
        if (a !== se && K(a, t))
          return i[t] = 4, a[t];
        Cn && (i[t] = 0);
      }
    }
    const c = Yt[t];
    let d, p;
    if (c)
      return t === "$attrs" && ge(e.attrs, "get", ""), c(e);
    if (
      // css module (injected by vue-loader)
      (d = o.__cssModules) && (d = d[t])
    )
      return d;
    if (a !== se && K(a, t))
      return i[t] = 4, a[t];
    if (
      // global properties
      p = r.config.globalProperties, K(p, t)
    )
      return p[t];
  },
  set({ _: e }, t, a) {
    const { data: n, setupState: s, ctx: l } = e;
    return cn(s, t) ? (s[t] = a, !0) : n !== se && K(n, t) ? (n[t] = a, !0) : K(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (l[t] = a, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: a, ctx: n, appContext: s, props: l, type: i }
  }, o) {
    let r;
    return !!(a[o] || e !== se && o[0] !== "$" && K(e, o) || cn(t, o) || K(l, o) || K(n, o) || K(Yt, o) || K(s.config.globalProperties, o) || (r = i.__cssModules) && r[o]);
  },
  defineProperty(e, t, a) {
    return a.get != null ? e._.accessCache[t] = 0 : K(a, "value") && this.set(e, t, a.value, null), Reflect.defineProperty(e, t, a);
  }
};
function gs(e) {
  return B(e) ? e.reduce(
    (t, a) => (t[a] = null, t),
    {}
  ) : e;
}
let Cn = !0;
function ko(e) {
  const t = Ol(e), a = e.proxy, n = e.ctx;
  Cn = !1, t.beforeCreate && vs(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: l,
    methods: i,
    watch: o,
    provide: r,
    inject: c,
    // lifecycle
    created: d,
    beforeMount: p,
    mounted: _,
    beforeUpdate: v,
    updated: T,
    activated: f,
    deactivated: x,
    beforeDestroy: b,
    beforeUnmount: C,
    destroyed: z,
    unmounted: H,
    render: q,
    renderTracked: xe,
    renderTriggered: E,
    errorCaptured: I,
    serverPrefetch: Q,
    // public API
    expose: ke,
    inheritAttrs: pt,
    // assets
    components: gt,
    directives: _t,
    filters: Ft
  } = t;
  if (c && So(c, n, null), i)
    for (const ee in i) {
      const le = i[ee];
      j(le) && (n[ee] = le.bind(a));
    }
  if (s) {
    const ee = s.call(a, a);
    J(ee) && (e.data = /* @__PURE__ */ Ga(ee));
  }
  if (Cn = !0, l)
    for (const ee in l) {
      const le = l[ee], vt = j(le) ? le.bind(a, a) : j(le.get) ? le.get.bind(a, a) : We, ma = !j(le) && j(le.set) ? le.set.bind(a) : We, Vt = ne({
        get: vt,
        set: ma
      });
      Object.defineProperty(n, ee, {
        enumerable: !0,
        configurable: !0,
        get: () => Vt.value,
        set: (He) => Vt.value = He
      });
    }
  if (o)
    for (const ee in o)
      Ml(o[ee], n, a, ee);
  if (r) {
    const ee = j(r) ? r.call(a) : r;
    Reflect.ownKeys(ee).forEach((le) => {
      to(le, ee[le]);
    });
  }
  d && vs(d, e, "c");
  function he(ee, le) {
    B(le) ? le.forEach((vt) => ee(vt.bind(a))) : le && ee(le.bind(a));
  }
  if (he(ho, p), he(co, _), he(fo, v), he(mo, T), he(oo, f), he(ro, x), he(wo, I), he(bo, xe), he(Vo, E), he(po, C), he(go, H), he(vo, Q), B(ke))
    if (ke.length) {
      const ee = e.exposed || (e.exposed = {});
      ke.forEach((le) => {
        Object.defineProperty(ee, le, {
          get: () => a[le],
          set: (vt) => a[le] = vt,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  q && e.render === We && (e.render = q), pt != null && (e.inheritAttrs = pt), gt && (e.components = gt), _t && (e.directives = _t), Q && Tl(e);
}
function So(e, t, a = We) {
  B(e) && (e = Ln(e));
  for (const n in e) {
    const s = e[n];
    let l;
    J(s) ? "default" in s ? l = _e(
      s.from || n,
      s.default,
      !0
    ) : l = _e(s.from || n) : l = _e(s), /* @__PURE__ */ ve(l) ? Object.defineProperty(t, n, {
      enumerable: !0,
      configurable: !0,
      get: () => l.value,
      set: (i) => l.value = i
    }) : t[n] = l;
  }
}
function vs(e, t, a) {
  Ue(
    B(e) ? e.map((n) => n.bind(t.proxy)) : e.bind(t.proxy),
    t,
    a
  );
}
function Ml(e, t, a, n) {
  let s = n.includes(".") ? Sl(a, n) : () => a[n];
  if (oe(e)) {
    const l = t[e];
    j(l) && dn(s, l);
  } else if (j(e))
    dn(s, e.bind(a));
  else if (J(e))
    if (B(e))
      e.forEach((l) => Ml(l, t, a, n));
    else {
      const l = j(e.handler) ? e.handler.bind(a) : t[e.handler];
      j(l) && dn(s, l, e);
    }
}
function Ol(e) {
  const t = e.type, { mixins: a, extends: n } = t, {
    mixins: s,
    optionsCache: l,
    config: { optionMergeStrategies: i }
  } = e.appContext, o = l.get(t);
  let r;
  return o ? r = o : !s.length && !a && !n ? r = t : (r = {}, s.length && s.forEach(
    (c) => Ea(r, c, i, !0)
  ), Ea(r, t, i)), J(t) && l.set(t, r), r;
}
function Ea(e, t, a, n = !1) {
  const { mixins: s, extends: l } = t;
  l && Ea(e, l, a, !0), s && s.forEach(
    (i) => Ea(e, i, a, !0)
  );
  for (const i in t)
    if (!(n && i === "expose")) {
      const o = Ao[i] || a && a[i];
      e[i] = o ? o(e[i], t[i]) : t[i];
    }
  return e;
}
const Ao = {
  data: Vs,
  props: bs,
  emits: bs,
  // objects
  methods: Nt,
  computed: Nt,
  // lifecycle
  beforeCreate: Ve,
  created: Ve,
  beforeMount: Ve,
  mounted: Ve,
  beforeUpdate: Ve,
  updated: Ve,
  beforeDestroy: Ve,
  beforeUnmount: Ve,
  destroyed: Ve,
  unmounted: Ve,
  activated: Ve,
  deactivated: Ve,
  errorCaptured: Ve,
  serverPrefetch: Ve,
  // assets
  components: Nt,
  directives: Nt,
  // watch
  watch: _o,
  // provide / inject
  provide: Vs,
  inject: To
};
function Vs(e, t) {
  return t ? e ? function() {
    return de(
      j(e) ? e.call(this, this) : e,
      j(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function To(e, t) {
  return Nt(Ln(e), Ln(t));
}
function Ln(e) {
  if (B(e)) {
    const t = {};
    for (let a = 0; a < e.length; a++)
      t[e[a]] = e[a];
    return t;
  }
  return e;
}
function Ve(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Nt(e, t) {
  return e ? de(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function bs(e, t) {
  return e ? B(e) && B(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : de(
    /* @__PURE__ */ Object.create(null),
    gs(e),
    gs(t ?? {})
  ) : t;
}
function _o(e, t) {
  if (!e) return t;
  if (!t) return e;
  const a = de(/* @__PURE__ */ Object.create(null), e);
  for (const n in t)
    a[n] = Ve(e[n], t[n]);
  return a;
}
function Cl() {
  return {
    app: null,
    config: {
      isNativeTag: qs,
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
let Mo = 0;
function Oo(e, t) {
  return function(n, s = null) {
    j(n) || (n = de({}, n)), s != null && !J(s) && (s = null);
    const l = Cl(), i = /* @__PURE__ */ new WeakSet(), o = [];
    let r = !1;
    const c = l.app = {
      _uid: Mo++,
      _component: n,
      _props: s,
      _container: null,
      _context: l,
      _instance: null,
      version: rr,
      get config() {
        return l.config;
      },
      set config(d) {
      },
      use(d, ...p) {
        return i.has(d) || (d && j(d.install) ? (i.add(d), d.install(c, ...p)) : j(d) && (i.add(d), d(c, ...p))), c;
      },
      mixin(d) {
        return l.mixins.includes(d) || l.mixins.push(d), c;
      },
      component(d, p) {
        return p ? (l.components[d] = p, c) : l.components[d];
      },
      directive(d, p) {
        return p ? (l.directives[d] = p, c) : l.directives[d];
      },
      mount(d, p, _) {
        if (!r) {
          const v = c._ceVNode || $(n, s);
          return v.appContext = l, _ === !0 ? _ = "svg" : _ === !1 && (_ = void 0), e(v, d, _), r = !0, c._container = d, d.__vue_app__ = c, en(v.component);
        }
      },
      onUnmount(d) {
        o.push(d);
      },
      unmount() {
        r && (Ue(
          o,
          c._instance,
          16
        ), e(null, c._container), delete c._container.__vue_app__);
      },
      provide(d, p) {
        return l.provides[d] = p, c;
      },
      runWithContext(d) {
        const p = Pt;
        Pt = c;
        try {
          return d();
        } finally {
          Pt = p;
        }
      }
    };
    return c;
  };
}
let Pt = null;
const Co = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${De(t)}Modifiers`] || e[`${mt(t)}Modifiers`];
function Lo(e, t, ...a) {
  if (e.isUnmounted) return;
  const n = e.vnode.props || se;
  let s = a;
  const l = t.startsWith("update:"), i = l && Co(n, t.slice(7));
  i && (i.trim && (s = a.map((d) => oe(d) ? d.trim() : d)), i.number && (s = s.map(Un)));
  let o, r = n[o = nn(t)] || // also try camelCase event handler (#2249)
  n[o = nn(De(t))];
  !r && l && (r = n[o = nn(mt(t))]), r && Ue(
    r,
    e,
    6,
    s
  );
  const c = n[o + "Once"];
  if (c) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[o])
      return;
    e.emitted[o] = !0, Ue(
      c,
      e,
      6,
      s
    );
  }
}
const Po = /* @__PURE__ */ new WeakMap();
function Ll(e, t, a = !1) {
  const n = a ? Po : t.emitsCache, s = n.get(e);
  if (s !== void 0)
    return s;
  const l = e.emits;
  let i = {}, o = !1;
  if (!j(e)) {
    const r = (c) => {
      const d = Ll(c, t, !0);
      d && (o = !0, de(i, d));
    };
    !a && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
  }
  return !l && !o ? (J(e) && n.set(e, null), null) : (B(l) ? l.forEach((r) => i[r] = null) : de(i, l), J(e) && n.set(e, i), i);
}
function Ya(e, t) {
  return !e || !za(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), K(e, t[0].toLowerCase() + t.slice(1)) || K(e, mt(t)) || K(e, t));
}
function ws(e) {
  const {
    type: t,
    vnode: a,
    proxy: n,
    withProxy: s,
    propsOptions: [l],
    slots: i,
    attrs: o,
    emit: r,
    render: c,
    renderCache: d,
    props: p,
    data: _,
    setupState: v,
    ctx: T,
    inheritAttrs: f
  } = e, x = Pa(e);
  let b, C;
  try {
    if (a.shapeFlag & 4) {
      const H = s || n, q = H;
      b = qe(
        c.call(
          q,
          H,
          d,
          p,
          v,
          _,
          T
        )
      ), C = o;
    } else {
      const H = t;
      b = qe(
        H.length > 1 ? H(
          p,
          { attrs: o, slots: i, emit: r }
        ) : H(
          p,
          null
        )
      ), C = t.props ? o : Ho(o);
    }
  } catch (H) {
    At.length = 0, Za(H, e, 1), b = $(Ie);
  }
  let z = b;
  if (C && f !== !1) {
    const H = Object.keys(C), { shapeFlag: q } = z;
    H.length && q & 7 && (l && H.some(Na) && (C = Eo(
      C,
      l
    )), z = Ht(z, C, !1, !0));
  }
  if (a.dirs && (z = Ht(z, null, !1, !0), z.dirs = z.dirs ? z.dirs.concat(a.dirs) : a.dirs), a.transition) {
    const H = Ja(z.type) && Al(z) || z;
    Gt(H, a.transition);
  }
  return b = z, Pa(x), b;
}
function Pl(e, t = !0) {
  let a;
  for (let n = 0; n < e.length; n++) {
    const s = e[n];
    if (ra(s)) {
      if (s.type !== Ie || s.children === "v-if") {
        if (a)
          return;
        a = s;
      }
    } else
      return;
  }
  return a;
}
const Ho = (e) => {
  let t;
  for (const a in e)
    (a === "class" || a === "style" || za(a)) && ((t || (t = {}))[a] = e[a]);
  return t;
}, Eo = (e, t) => {
  const a = {};
  for (const n in e)
    (!Na(n) || !(n.slice(9) in t)) && (a[n] = e[n]);
  return a;
};
function Fo(e, t, a) {
  const { props: n, children: s, component: l } = e, { props: i, children: o, patchFlag: r } = t, c = l.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (a && r >= 0) {
    if (r & 1024)
      return !0;
    if (r & 16)
      return n ? ys(n, i, c) : !!i;
    if (r & 8) {
      const d = t.dynamicProps;
      for (let p = 0; p < d.length; p++) {
        const _ = d[p];
        if (Hl(i, n, _) && !Ya(c, _))
          return !0;
      }
    }
  } else
    return (s || o) && (!o || !o.$stable) ? !0 : n === i ? !1 : n ? i ? ys(n, i, c) : !0 : !!i;
  return !1;
}
function ys(e, t, a) {
  const n = Object.keys(t);
  if (n.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < n.length; s++) {
    const l = n[s];
    if (!K(e, l) || Hl(t, e, l) && !Ya(a, l))
      return !0;
  }
  return !1;
}
function Hl(e, t, a) {
  const n = e[a], s = t[a];
  return a === "style" && J(n) && J(s) ? !Ka(n, s) : n !== s;
}
function Do({ vnode: e, parent: t, suspense: a }, n) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = n, e = s), s === e)
      (e = t.vnode).el = n, t = t.parent;
    else
      break;
  }
  a && a.activeBranch === e && (a.vnode.el = n);
}
const El = {}, Fl = () => Object.create(El), Dl = (e) => Object.getPrototypeOf(e) === El;
function Ro(e, t, a, n = !1) {
  const s = {}, l = Fl();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Rl(e, t, s, l);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  a ? e.props = n ? s : /* @__PURE__ */ Bi(s) : e.type.props ? e.props = s : e.props = l, e.attrs = l;
}
function Uo(e, t, a, n) {
  const {
    props: s,
    attrs: l,
    vnode: { patchFlag: i }
  } = e, o = /* @__PURE__ */ Z(s), [r] = e.propsOptions;
  let c = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (n || i > 0) && !(i & 16)
  ) {
    if (i & 8) {
      const d = e.vnode.dynamicProps;
      for (let p = 0; p < d.length; p++) {
        let _ = d[p];
        if (Ya(e.emitsOptions, _))
          continue;
        const v = t[_];
        if (r)
          if (K(l, _))
            v !== l[_] && (l[_] = v, c = !0);
          else {
            const T = De(_);
            s[T] = Pn(
              r,
              o,
              T,
              v,
              e,
              !1
            );
          }
        else
          v !== l[_] && (l[_] = v, c = !0);
      }
    }
  } else {
    Rl(e, t, s, l) && (c = !0);
    let d;
    for (const p in o)
      (!t || // for camelCase
      !K(t, p) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((d = mt(p)) === p || !K(t, d))) && (r ? a && // for camelCase
      (a[p] !== void 0 || // for kebab-case
      a[d] !== void 0) && (s[p] = Pn(
        r,
        o,
        p,
        void 0,
        e,
        !0
      )) : delete s[p]);
    if (l !== o)
      for (const p in l)
        (!t || !K(t, p)) && (delete l[p], c = !0);
  }
  c && st(e.attrs, "set", "");
}
function Rl(e, t, a, n) {
  const [s, l] = e.propsOptions;
  let i = !1, o;
  if (t)
    for (let r in t) {
      if (Xt(r))
        continue;
      const c = t[r];
      let d;
      s && K(s, d = De(r)) ? !l || !l.includes(d) ? a[d] = c : (o || (o = {}))[d] = c : Ya(e.emitsOptions, r) || (!(r in n) || c !== n[r]) && (n[r] = c, i = !0);
    }
  if (l) {
    const r = /* @__PURE__ */ Z(a), c = o || se;
    for (let d = 0; d < l.length; d++) {
      const p = l[d];
      a[p] = Pn(
        s,
        r,
        p,
        c[p],
        e,
        !K(c, p)
      );
    }
  }
  return i;
}
function Pn(e, t, a, n, s, l) {
  const i = e[a];
  if (i != null) {
    const o = K(i, "default");
    if (o && n === void 0) {
      const r = i.default;
      if (i.type !== Function && !i.skipFactory && j(r)) {
        const { propsDefaults: c } = s;
        if (a in c)
          n = c[a];
        else {
          const d = ca(s);
          n = c[a] = r.call(
            null,
            t
          ), d();
        }
      } else
        n = r;
      s.ce && s.ce._setProp(a, n);
    }
    i[
      0
      /* shouldCast */
    ] && (l && !o ? n = !1 : i[
      1
      /* shouldCastTrue */
    ] && (n === "" || n === mt(a)) && (n = !0));
  }
  return n;
}
const Io = /* @__PURE__ */ new WeakMap();
function Ul(e, t, a = !1) {
  const n = a ? Io : t.propsCache, s = n.get(e);
  if (s)
    return s;
  const l = e.props, i = {}, o = [];
  let r = !1;
  if (!j(e)) {
    const d = (p) => {
      r = !0;
      const [_, v] = Ul(p, t, !0);
      de(i, _), v && o.push(...v);
    };
    !a && t.mixins.length && t.mixins.forEach(d), e.extends && d(e.extends), e.mixins && e.mixins.forEach(d);
  }
  if (!l && !r)
    return J(e) && n.set(e, xt), xt;
  if (B(l))
    for (let d = 0; d < l.length; d++) {
      const p = De(l[d]);
      xs(p) && (i[p] = se);
    }
  else if (l)
    for (const d in l) {
      const p = De(d);
      if (xs(p)) {
        const _ = l[d], v = i[p] = B(_) || j(_) ? { type: _ } : de({}, _), T = v.type;
        let f = !1, x = !0;
        if (B(T))
          for (let b = 0; b < T.length; ++b) {
            const C = T[b], z = j(C) && C.name;
            if (z === "Boolean") {
              f = !0;
              break;
            } else z === "String" && (x = !1);
          }
        else
          f = j(T) && T.name === "Boolean";
        v[
          0
          /* shouldCast */
        ] = f, v[
          1
          /* shouldCastTrue */
        ] = x, (f || K(v, "default")) && o.push(p);
      }
    }
  const c = [i, o];
  return J(e) && n.set(e, c), c;
}
function xs(e) {
  return e[0] !== "$" && !Xt(e);
}
const Gn = (e) => e === "_" || e === "_ctx" || e === "$stable", Zn = (e) => B(e) ? e.map(qe) : [qe(e)], $o = (e, t, a) => {
  if (t._n)
    return t;
  const n = eo((...s) => Zn(t(...s)), a);
  return n._c = !1, n;
}, Il = (e, t, a) => {
  const n = e._ctx;
  for (const s in e) {
    if (Gn(s)) continue;
    const l = e[s];
    if (j(l))
      t[s] = $o(s, l, n);
    else if (l != null) {
      const i = Zn(l);
      t[s] = () => i;
    }
  }
}, $l = (e, t) => {
  const a = Zn(t);
  e.slots.default = () => a;
}, Bl = (e, t, a) => {
  for (const n in t)
    (a || !Gn(n)) && (e[n] = t[n]);
}, Bo = (e, t, a) => {
  const n = e.slots = Fl();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (Bl(n, t, a), a && Zs(n, "_", s, !0)) : Il(t, n);
  } else t && $l(e, t);
}, zo = (e, t, a) => {
  const { vnode: n, slots: s } = e;
  let l = !0, i = se;
  if (n.shapeFlag & 32) {
    const o = t._;
    o ? a && o === 1 ? l = !1 : Bl(s, t, a) : (l = !t.$stable, Il(t, s)), i = t;
  } else t && ($l(e, t), i = { default: 1 });
  if (l)
    for (const o in s)
      !Gn(o) && i[o] == null && delete s[o];
}, be = Wo;
function No(e) {
  return jo(e);
}
function jo(e, t) {
  const a = qa();
  a.__VUE__ = !0;
  const {
    insert: n,
    remove: s,
    patchProp: l,
    createElement: i,
    createText: o,
    createComment: r,
    setText: c,
    setElementText: d,
    parentNode: p,
    nextSibling: _,
    setScopeId: v = We,
    insertStaticContent: T
  } = e, f = (u, h, g, S = null, w = null, k = null, L = void 0, O = null, M = !!h.dynamicChildren) => {
    if (u === h)
      return;
    u && !It(u, h) && (S = pa(u), He(u, w, k, !0), u = null), h.patchFlag === -2 && (M = !1, h.dynamicChildren = null), h.dynamicChildren && u && u.dynamicChildren && u.dynamicChildren.hasOnce && (h.dynamicChildren === xt && (h.dynamicChildren = []), h.dynamicChildren.hasOnce = !0);
    const { type: y, ref: R, shapeFlag: P } = h;
    switch (y) {
      case Qa:
        x(u, h, g, S);
        break;
      case Ie:
        b(u, h, g, S);
        break;
      case mn:
        u == null && C(h, g, S, L);
        break;
      case G:
        gt(
          u,
          h,
          g,
          S,
          w,
          k,
          L,
          O,
          M
        );
        break;
      default:
        P & 1 ? q(
          u,
          h,
          g,
          S,
          w,
          k,
          L,
          O,
          M
        ) : P & 6 ? _t(
          u,
          h,
          g,
          S,
          w,
          k,
          L,
          O,
          M
        ) : (P & 64 || P & 128) && y.process(
          u,
          h,
          g,
          S,
          w,
          k,
          L,
          O,
          M,
          Rt
        );
    }
    R != null && w ? Zt(R, u && u.ref, k, h || u, !h) : R == null && u && u.ref != null && Zt(u.ref, null, k, u, !0);
  }, x = (u, h, g, S) => {
    if (u == null)
      n(
        h.el = o(h.children),
        g,
        S
      );
    else {
      const w = h.el = u.el;
      h.children !== u.children && c(w, h.children);
    }
  }, b = (u, h, g, S) => {
    u == null ? n(
      h.el = r(h.children || ""),
      g,
      S
    ) : h.el = u.el;
  }, C = (u, h, g, S) => {
    [u.el, u.anchor] = T(
      u.children,
      h,
      g,
      S,
      u.el,
      u.anchor
    );
  }, z = ({ el: u, anchor: h }, g, S) => {
    let w;
    for (; u && u !== h; )
      w = _(u), n(u, g, S), u = w;
    n(h, g, S);
  }, H = ({ el: u, anchor: h }) => {
    let g;
    for (; u && u !== h; )
      g = _(u), s(u), u = g;
    s(h);
  }, q = (u, h, g, S, w, k, L, O, M) => {
    if (h.type === "svg" ? L = "svg" : h.type === "math" && (L = "mathml"), u == null)
      xe(
        h,
        g,
        S,
        w,
        k,
        L,
        O,
        M
      );
    else {
      const y = u.el && u.el._isVueCE ? u.el : null;
      try {
        y && y._beginPatch(), Q(
          u,
          h,
          w,
          k,
          L,
          O,
          M
        );
      } finally {
        y && y._endPatch();
      }
    }
  }, xe = (u, h, g, S, w, k, L, O) => {
    let M, y;
    const { props: R, shapeFlag: P, transition: U, dirs: N } = u;
    if (M = u.el = i(
      u.type,
      k,
      R && R.is,
      R
    ), P & 8 ? d(M, u.children) : P & 16 && I(
      u.children,
      M,
      null,
      S,
      w,
      fn(u, k),
      L,
      O
    ), N && bt(u, null, S, "created"), E(M, u, u.scopeId, L, S), R) {
      for (const te in R)
        te !== "value" && !Xt(te) && l(M, te, null, R[te], k, S);
      "value" in R && l(M, "value", null, R.value, k), (y = R.onVnodeBeforeMount) && ze(y, S, u);
    }
    N && bt(u, null, S, "beforeMount");
    const X = qo(w, U);
    X ? U.beforeEnter(M) : U && !U.persisted && (M[Ko] = !0), n(M, h, g), ((y = R && R.onVnodeMounted) || X || N) && be(() => {
      try {
        y && ze(y, S, u), X && U.enter(M), N && bt(u, null, S, "mounted");
      } finally {
      }
    }, w);
  }, E = (u, h, g, S, w) => {
    if (g && v(u, g), S)
      for (let k = 0; k < S.length; k++)
        v(u, S[k]);
    if (w) {
      let k = w.subTree;
      if (h === k || jl(k.type) && (k.ssContent === h || k.ssFallback === h)) {
        const L = w.vnode;
        E(
          u,
          L,
          L.scopeId,
          L.slotScopeIds,
          w.parent
        );
      }
    }
  }, I = (u, h, g, S, w, k, L, O, M = 0) => {
    for (let y = M; y < u.length; y++) {
      const R = u[y] = O ? nt(u[y]) : qe(u[y]);
      f(
        null,
        R,
        h,
        g,
        S,
        w,
        k,
        L,
        O
      );
    }
  }, Q = (u, h, g, S, w, k, L) => {
    const O = h.el = u.el;
    let { patchFlag: M, dynamicChildren: y, dirs: R } = h;
    M |= u.patchFlag & 16;
    const P = u.props || se, U = h.props || se;
    let N;
    if (g && wt(g, !1), (N = U.onVnodeBeforeUpdate) && ze(N, g, h, u), R && bt(h, u, g, "beforeUpdate"), g && wt(g, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    y && (!u.dynamicChildren || u.dynamicChildren.length !== y.length) && (M = 0, L = !1, y = null), (P.innerHTML && U.innerHTML == null || P.textContent && U.textContent == null) && d(O, ""), y ? ke(
      u.dynamicChildren,
      y,
      O,
      g,
      S,
      fn(h, w),
      k
    ) : L || le(
      u,
      h,
      O,
      null,
      g,
      S,
      fn(h, w),
      k,
      !1
    ), M > 0) {
      if (M & 16)
        pt(O, P, U, g, w);
      else if (M & 2 && P.class !== U.class && l(O, "class", null, U.class, w), M & 4 && l(O, "style", P.style, U.style, w), M & 8) {
        const X = h.dynamicProps;
        for (let te = 0; te < X.length; te++) {
          const Y = X[te], ue = P[Y], ce = U[Y];
          (ce !== ue || Y === "value") && l(O, Y, ue, ce, w, g);
        }
      }
      M & 1 && u.children !== h.children && d(O, h.children);
    } else !L && y == null && pt(O, P, U, g, w);
    ((N = U.onVnodeUpdated) || R) && be(() => {
      N && ze(N, g, h, u), R && bt(h, u, g, "updated");
    }, S);
  }, ke = (u, h, g, S, w, k, L) => {
    for (let O = 0; O < h.length; O++) {
      const M = u[O], y = h[O], R = M.el || Qt(M), P = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        R && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (M.type === G || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !It(M, y) || // - In the case of a component, it could contain anything.
        M.shapeFlag & 198) ? p(R) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          g
        )
      );
      f(
        M,
        y,
        P,
        null,
        S,
        w,
        k,
        L,
        !0
      );
    }
  }, pt = (u, h, g, S, w) => {
    if (h !== g) {
      if (h !== se)
        for (const k in h)
          !Xt(k) && !(k in g) && l(
            u,
            k,
            h[k],
            null,
            w,
            S
          );
      for (const k in g) {
        if (Xt(k)) continue;
        const L = g[k], O = h[k];
        L !== O && k !== "value" && l(u, k, O, L, w, S);
      }
      "value" in g && l(u, "value", h.value, g.value, w);
    }
  }, gt = (u, h, g, S, w, k, L, O, M) => {
    const y = h.el = u ? u.el : o(""), R = h.anchor = u ? u.anchor : o("");
    let { patchFlag: P, dynamicChildren: U, slotScopeIds: N } = h;
    N && (O = O ? O.concat(N) : N), u == null ? (n(y, g, S), n(R, g, S), I(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      h.children || [],
      g,
      R,
      w,
      k,
      L,
      O,
      M
    )) : P > 0 && P & 64 && U && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    u.dynamicChildren && u.dynamicChildren.length === U.length ? (ke(
      u.dynamicChildren,
      U,
      g,
      w,
      k,
      L,
      O
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (h.key != null || w && h === w.subTree) && zl(
      u,
      h,
      !0
      /* shallow */
    )) : le(
      u,
      h,
      g,
      R,
      w,
      k,
      L,
      O,
      M
    );
  }, _t = (u, h, g, S, w, k, L, O, M) => {
    h.slotScopeIds = O, u == null ? h.shapeFlag & 512 ? w.ctx.activate(
      h,
      g,
      S,
      L,
      M
    ) : Ft(
      h,
      g,
      S,
      w,
      k,
      L,
      M
    ) : fa(u, h, M);
  }, Ft = (u, h, g, S, w, k, L) => {
    const O = u.component = er(
      u,
      S,
      w
    );
    if (Wn(u) && (O.ctx.renderer = Rt), ar(O, !1, L), O.asyncDep) {
      if (w && w.registerDep(
        O,
        he,
        L,
        k
      ), !u.el) {
        const M = O.subTree = $(Ie);
        b(null, M, h, g), u.placeholder = M.el;
      }
    } else
      he(
        O,
        u,
        h,
        g,
        w,
        k,
        L
      );
  }, fa = (u, h, g) => {
    const S = h.component = u.component;
    if (Fo(u, h, g))
      if (S.asyncDep && !S.asyncResolved) {
        h.el = u.el, h.placeholder = u.placeholder, ee(S, h, g);
        return;
      } else
        S.next = h, S.update();
    else
      h.el = u.el, h.placeholder = u.placeholder, S.vnode = h;
  }, he = (u, h, g, S, w, k, L) => {
    const O = () => {
      if (u.isMounted) {
        let { next: P, bu: U, u: N, parent: X, vnode: te } = u;
        {
          const $e = Nl(u);
          if ($e) {
            P && (P.el = te.el, ee(u, P, L)), $e.asyncDep.then(() => {
              const et = () => {
                u.job.flags & 8 || (w && w.pendingBranch ? be(et, w) : y());
              };
              et.flags = 48, be(et, w);
            });
            return;
          }
        }
        let Y = P, ue;
        wt(u, !1), P ? (P.el = te.el, ee(u, P, L)) : P = te, U && Sa(U), (ue = P.props && P.props.onVnodeBeforeUpdate) && ze(ue, X, P, te), wt(u, !0);
        const ce = ws(u), Ee = u.subTree;
        u.subTree = ce, f(
          Ee,
          ce,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          p(
            Ee.el || Qt(Ee)
          ),
          // anchor may have changed if it's in a fragment
          pa(Ee),
          u,
          w,
          k
        ), P.el = ce.el, Y === null && Do(u, ce.el), N && be(N, w), (ue = P.props && P.props.onVnodeUpdated) && be(
          () => ze(ue, X, P, te),
          w
        );
      } else {
        let P;
        const { el: U, props: N } = h, { bm: X, m: te, parent: Y, root: ue, type: ce } = u, Ee = Jt(h);
        wt(u, !1), X && Sa(X), !Ee && (P = N && N.onVnodeBeforeMount) && ze(P, Y, h), wt(u, !0);
        {
          ue.ce && ue.ce._hasShadowRoot() && ue.ce._injectChildStyle(
            ce,
            u.parent ? u.parent.type : void 0
          );
          const $e = u.subTree = ws(u);
          f(
            null,
            $e,
            g,
            S,
            u,
            w,
            k
          ), h.el = $e.el;
        }
        if (te && be(te, w), !Ee && (P = N && N.onVnodeMounted)) {
          const $e = h;
          be(
            () => ze(P, Y, $e),
            w
          );
        }
        (h.shapeFlag & 256 || Y && Jt(Y.vnode) && Y.vnode.shapeFlag & 256) && u.a && be(u.a, w), u.isMounted = !0, h = g = S = null;
      }
    };
    u.scope.on();
    const M = u.effect = new el(O);
    u.scope.off();
    const y = u.update = M.run.bind(M), R = u.job = M.runIfDirty.bind(M);
    R.i = u, R.id = u.uid, M.scheduler = () => Kn(R), wt(u, !0), y();
  }, ee = (u, h, g) => {
    h.component = u;
    const S = u.vnode.props;
    u.vnode = h, u.next = null, Uo(u, h.props, S, g), zo(u, h.children, g), Ze(), Vl(u), Je();
  }, le = (u, h, g, S, w, k, L, O, M = !1) => {
    const y = u && u.children, R = u ? u.shapeFlag : 0, P = h.children, { patchFlag: U, shapeFlag: N } = h;
    if (U > 0) {
      if (U & 128) {
        ma(
          y,
          P,
          g,
          S,
          w,
          k,
          L,
          O,
          M
        );
        return;
      } else if (U & 256) {
        vt(
          y,
          P,
          g,
          S,
          w,
          k,
          L,
          O,
          M
        );
        return;
      }
    }
    N & 8 ? (R & 16 && Dt(y, w, k), P !== y && d(g, P)) : R & 16 ? N & 16 ? ma(
      y,
      P,
      g,
      S,
      w,
      k,
      L,
      O,
      M
    ) : Dt(y, w, k, !0) : (R & 8 && d(g, ""), N & 16 && I(
      P,
      g,
      S,
      w,
      k,
      L,
      O,
      M
    ));
  }, vt = (u, h, g, S, w, k, L, O, M) => {
    u = u || xt, h = h || xt;
    const y = u.length, R = h.length, P = Math.min(y, R);
    let U;
    for (U = 0; U < P; U++) {
      const N = h[U] = M ? nt(h[U]) : qe(h[U]);
      f(
        u[U],
        N,
        g,
        null,
        w,
        k,
        L,
        O,
        M
      );
    }
    y > R ? Dt(
      u,
      w,
      k,
      !0,
      !1,
      P
    ) : I(
      h,
      g,
      S,
      w,
      k,
      L,
      O,
      M,
      P
    );
  }, ma = (u, h, g, S, w, k, L, O, M) => {
    let y = 0;
    const R = h.length;
    let P = u.length - 1, U = R - 1;
    for (; y <= P && y <= U; ) {
      const N = u[y], X = h[y] = M ? nt(h[y]) : qe(h[y]);
      if (It(N, X))
        f(
          N,
          X,
          g,
          null,
          w,
          k,
          L,
          O,
          M
        );
      else
        break;
      y++;
    }
    for (; y <= P && y <= U; ) {
      const N = u[P], X = h[U] = M ? nt(h[U]) : qe(h[U]);
      if (It(N, X))
        f(
          N,
          X,
          g,
          null,
          w,
          k,
          L,
          O,
          M
        );
      else
        break;
      P--, U--;
    }
    if (y > P) {
      if (y <= U) {
        const N = U + 1, X = N < R ? h[N].el : S;
        for (; y <= U; )
          f(
            null,
            h[y] = M ? nt(h[y]) : qe(h[y]),
            g,
            X,
            w,
            k,
            L,
            O,
            M
          ), y++;
      }
    } else if (y > U)
      for (; y <= P; )
        He(u[y], w, k, !0), y++;
    else {
      const N = y, X = y, te = /* @__PURE__ */ new Map();
      for (y = X; y <= U; y++) {
        const Se = h[y] = M ? nt(h[y]) : qe(h[y]);
        Se.key != null && te.set(Se.key, y);
      }
      let Y, ue = 0;
      const ce = U - X + 1;
      let Ee = !1, $e = 0;
      const et = new Array(ce);
      for (y = 0; y < ce; y++) et[y] = 0;
      for (y = N; y <= P; y++) {
        const Se = u[y];
        if (ue >= ce) {
          He(Se, w, k, !0);
          continue;
        }
        let Be;
        if (Se.key != null)
          Be = te.get(Se.key);
        else
          for (Y = X; Y <= U; Y++)
            if (et[Y - X] === 0 && It(Se, h[Y])) {
              Be = Y;
              break;
            }
        Be === void 0 ? He(Se, w, k, !0) : (et[Be - X] = y + 1, Be >= $e ? $e = Be : Ee = !0, f(
          Se,
          h[Be],
          g,
          null,
          w,
          k,
          L,
          O,
          M
        ), ue++);
      }
      const ns = Ee ? Xo(et) : xt;
      for (Y = ns.length - 1, y = ce - 1; y >= 0; y--) {
        const Se = X + y, Be = h[Se], ss = h[Se + 1], ls = Se + 1 < R ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          ss.el || Qt(ss)
        ) : S;
        et[y] === 0 ? f(
          null,
          Be,
          g,
          ls,
          w,
          k,
          L,
          O,
          M
        ) : Ee && (Y < 0 || y !== ns[Y] ? Vt(Be, g, ls, 2) : Y--);
      }
    }
  }, Vt = (u, h, g, S, w = null) => {
    const { el: k, type: L, transition: O, children: M, shapeFlag: y } = u;
    if (y & 6) {
      Vt(u.component.subTree, h, g, S);
      return;
    }
    if (y & 128) {
      u.suspense.move(h, g, S);
      return;
    }
    if (y & 64) {
      L.move(u, h, g, Rt);
      return;
    }
    if (L === G) {
      n(k, h, g);
      for (let P = 0; P < M.length; P++)
        Vt(M[P], h, g, S);
      n(u.anchor, h, g);
      return;
    }
    if (L === mn) {
      z(u, h, g);
      return;
    }
    if (S !== 2 && y & 1 && O)
      if (S === 0)
        O.persisted && !k[hn] ? n(k, h, g) : (O.beforeEnter(k), n(k, h, g), be(() => O.enter(k), w));
      else {
        const { leave: P, delayLeave: U, afterLeave: N } = O, X = () => {
          u.ctx.isUnmounted ? s(k) : n(k, h, g);
        }, te = () => {
          const Y = k._isLeaving || !!k[hn];
          k._isLeaving && k[hn](
            !0
            /* cancelled */
          ), O.persisted && !Y ? X() : P(k, () => {
            X(), N && N();
          });
        };
        U ? U(k, X, te) : te();
      }
    else
      n(k, h, g);
  }, He = (u, h, g, S = !1, w = !1) => {
    const {
      type: k,
      props: L,
      ref: O,
      children: M,
      dynamicChildren: y,
      shapeFlag: R,
      patchFlag: P,
      dirs: U,
      cacheIndex: N,
      memo: X
    } = u;
    if ((P === -2 || y && y.hasOnce) && (w = !1), O != null && (Ze(), Zt(O, null, g, u, !0), Je()), N != null && (!u.ctx || u.ctx === h) && (h.renderCache[N] = void 0), R & 256 && h.ctx.deactivate(u))
      return;
    const te = R & 1 && U, Y = !Jt(u);
    let ue;
    if (Y && (ue = L && L.onVnodeBeforeUnmount) && ze(ue, h, u), R & 6)
      oi(u.component, g, S);
    else {
      if (R & 128) {
        u.suspense.unmount(g, S);
        return;
      }
      te && bt(u, null, h, "beforeUnmount"), R & 64 ? u.type.remove(
        u,
        h,
        g,
        Rt,
        S
      ) : y && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !y.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (k !== G || P > 0 && P & 64) ? Dt(
        y,
        h,
        g,
        !1,
        !0
      ) : (k === G && P & 384 || !w && R & 16) && Dt(M, h, g), S && es(u);
    }
    const ce = X != null && N == null;
    (Y && (ue = L && L.onVnodeUnmounted) || te || ce) && be(() => {
      ue && ze(ue, h, u), te && bt(u, null, h, "unmounted"), ce && (u.el = null);
    }, g);
  }, es = (u) => {
    const { type: h, el: g, anchor: S, transition: w } = u, k = h === G;
    if (k && !w) {
      ts(g, S);
      return;
    }
    if (h === mn) {
      H(u), w && !w.persisted && w.afterLeave && w.afterLeave();
      return;
    }
    const L = k ? Mn(u) : u, O = () => {
      k ? p(g) && ts(g, S) : s(g), w && !w.persisted && w.afterLeave && w.afterLeave();
    };
    if (L && L.shapeFlag & 1 && w && !w.persisted) {
      const { leave: M, delayLeave: y } = w, R = L.el, P = () => M(R, O);
      y ? y(R, O, P) : P();
    } else
      O();
  }, ts = (u, h) => {
    let g;
    for (; u !== h; )
      g = _(u), s(u), u = g;
    s(h);
  }, oi = (u, h, g) => {
    const { bum: S, scope: w, job: k, subTree: L, um: O, m: M, a: y } = u;
    ks(M), ks(y), S && Sa(S), w.stop(), k ? (k.flags |= 8, He(L, u, h, g)) : L && (L.transition = u.vnode.transition, He(L, u, h, g)), O && be(O, h);
    const R = () => {
      u.isUnmounted = !0;
    };
    R.flags = 16, be(R, h);
  }, Dt = (u, h, g, S = !1, w = !1, k = 0) => {
    for (let L = k; L < u.length; L++)
      He(u[L], h, g, S, w);
  }, pa = (u) => {
    if (u.shapeFlag & 6)
      return pa(u.component.subTree);
    if (u.shapeFlag & 128)
      return u.suspense.next();
    const h = _(u.anchor || u.el), g = h && h[lo];
    return g ? _(g) : h;
  }, as = (u, h, g) => {
    const S = u && h._vnode ? void 0 : u && u.component ? u.component.uid : Qo();
    Qi(() => {
      u == null ? h._vnode && He(h._vnode, null, null, !0) : f(
        h._vnode || null,
        u,
        h,
        null,
        null,
        null,
        g
      ), h._vnode = u;
    }, S);
  }, Rt = {
    p: f,
    um: He,
    m: Vt,
    r: es,
    mt: Ft,
    mc: I,
    pc: le,
    pbc: ke,
    n: pa,
    o: e
  };
  return {
    render: as,
    hydrate: void 0,
    createApp: Oo(as)
  };
}
function fn({ type: e, props: t }, a) {
  return a === "svg" && e === "foreignObject" || a === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : a;
}
function wt({ effect: e, job: t }, a) {
  a ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function qo(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function zl(e, t, a = !1) {
  const n = e.children, s = t.children;
  if (B(n) && B(s))
    for (let l = 0; l < n.length; l++) {
      const i = n[l];
      let o = s[l];
      o.shapeFlag & 1 && !o.dynamicChildren && ((o.patchFlag <= 0 || o.patchFlag === 32) && (o = s[l] = nt(s[l]), o.el = i.el), !a && o.patchFlag !== -2 && zl(i, o)), o.type === Qa && (o.patchFlag === -1 && (o = s[l] = nt(o)), o.el = i.el), o.type === Ie && !o.el && (o.el = i.el);
    }
}
function Xo(e) {
  const t = e.slice(), a = [0];
  let n, s, l, i, o;
  const r = e.length;
  for (n = 0; n < r; n++) {
    const c = e[n];
    if (c !== 0) {
      if (s = a[a.length - 1], e[s] < c) {
        t[n] = s, a.push(n);
        continue;
      }
      for (l = 0, i = a.length - 1; l < i; )
        o = l + i >> 1, e[a[o]] < c ? l = o + 1 : i = o;
      c < e[a[l]] && (l > 0 && (t[n] = a[l - 1]), a[l] = n);
    }
  }
  for (l = a.length, i = a[l - 1]; l-- > 0; )
    a[l] = i, i = t[i];
  return a;
}
function Nl(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Nl(t);
}
function ks(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Qt(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Qt(t.subTree);
  const a = e.suspense;
  return a && a.activeBranch ? Qt(a.activeBranch) : null;
}
const jl = (e) => e.__isSuspense, Ko = /* @__PURE__ */ Symbol("_deferredEnter");
function Wo(e, t) {
  t && t.pendingBranch ? B(e) ? t.effects.push(...e) : t.effects.push(e) : Yi(e);
}
const G = /* @__PURE__ */ Symbol.for("v-fgt"), Qa = /* @__PURE__ */ Symbol.for("v-txt"), Ie = /* @__PURE__ */ Symbol.for("v-cmt"), mn = /* @__PURE__ */ Symbol.for("v-stc"), At = [];
let Te = null;
function F(e = !1) {
  At.push(Te = e ? null : []);
}
function ql() {
  At.pop(), Te = At[At.length - 1] || null;
}
let ia = 1;
function Fa(e, t = !1) {
  ia += e, e < 0 && Te && t && (Te.hasOnce = !0);
}
function Xl(e) {
  return e.dynamicChildren = ia > 0 ? Te || xt : null, ql(), ia > 0 && Te && Te.push(e), e;
}
function D(e, t, a, n, s, l) {
  return Xl(
    A(
      e,
      t,
      a,
      n,
      s,
      l,
      !0
    )
  );
}
function oa(e, t, a, n, s) {
  return Xl(
    $(
      e,
      t,
      a,
      n,
      s,
      !0
    )
  );
}
function ra(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function It(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Kl = ({ key: e }) => e ?? null, Aa = ({
  ref: e,
  ref_key: t,
  ref_for: a
}) => (typeof e == "number" && (e = "" + e), e != null ? oe(e) || /* @__PURE__ */ ve(e) || j(e) ? { i: Oe, r: e, k: t, f: !!a } : e : null);
function A(e, t = null, a = null, n = 0, s = null, l = e === G ? 0 : 1, i = !1, o = !1) {
  const r = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Kl(t),
    ref: t && Aa(t),
    scopeId: yl,
    slotScopeIds: null,
    children: a,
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
    shapeFlag: l,
    patchFlag: n,
    dynamicProps: s,
    dynamicChildren: null,
    appContext: null,
    ctx: Oe
  };
  return o ? (Da(r, a), l & 128 && e.normalize(r)) : a && (r.shapeFlag |= oe(a) ? 8 : 16), ia > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Te && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (r.patchFlag > 0 || l & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  r.patchFlag !== 32 && Te.push(r), r;
}
const $ = Go;
function Go(e, t = null, a = null, n = 0, s = null, l = !1) {
  if ((!e || e === yo) && (e = Ie), ra(e)) {
    const o = Ht(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return a && Da(o, a), ia > 0 && !l && Te && (o.shapeFlag & 6 ? Te[Te.indexOf(e)] = o : Te.push(o)), o.patchFlag = -2, o;
  }
  if (ir(e) && (e = e.__vccOpts), t) {
    t = Zo(t);
    let { class: o, style: r } = t;
    o && !oe(o) && (t.class = ht(o)), J(r) && (/* @__PURE__ */ qn(r) && !B(r) && (r = de({}, r)), t.style = Xa(r));
  }
  const i = oe(e) ? 1 : jl(e) ? 128 : Ja(e) ? 64 : J(e) ? 4 : j(e) ? 2 : 0;
  return A(
    e,
    t,
    a,
    n,
    s,
    i,
    l,
    !0
  );
}
function Zo(e) {
  return e ? /* @__PURE__ */ qn(e) ? de({}, e) : Dl(e) ? de({}, e[Jl] || e) : e : null;
}
function Ht(e, t, a = !1, n = !1) {
  const { props: s, ref: l, patchFlag: i, children: o, transition: r } = e, c = t ? Jo(s || {}, t) : s, d = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: c,
    key: c && Kl(c),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      a && l ? B(l) ? l.concat(Aa(t)) : [l, Aa(t)] : Aa(t)
    ) : l,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: o,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: t && e.type !== G ? i === -1 ? 16 : i | 16 : i,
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
    ssContent: e.ssContent && Ht(e.ssContent),
    ssFallback: e.ssFallback && Ht(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return r && n && Gt(
    d,
    r.clone(d)
  ), d;
}
function Jn(e = " ", t = 0) {
  return $(Qa, null, e, t);
}
function Tt(e = "", t = !1) {
  return t ? (F(), oa(Ie, null, e)) : $(Ie, null, e);
}
function qe(e) {
  return e == null || typeof e == "boolean" ? $(Ie) : B(e) ? $(
    G,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : ra(e) ? nt(e) : $(Qa, null, String(e));
}
function nt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Ht(e);
}
function Da(e, t) {
  let a = 0;
  const { shapeFlag: n } = e;
  if (t == null)
    t = null;
  else if (B(t))
    a = 16;
  else if (typeof t == "object")
    if (n & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), Da(e, s()), s._c && (s._d = !0));
      return;
    } else {
      a = 32;
      const s = t._;
      !s && !Dl(t) ? t._ctx = Oe : s === 3 && Oe && (Oe.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (j(t)) {
    if (n & 65) {
      Da(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Oe }, a = 32;
  } else
    t = String(t), n & 64 ? (a = 16, t = [Jn(t)]) : a = 8;
  e.children = t, e.shapeFlag |= a;
}
function Jo(...e) {
  const t = {};
  for (let a = 0; a < e.length; a++) {
    const n = e[a];
    for (const s in n)
      if (s === "class")
        t.class !== n.class && (t.class = ht([t.class, n.class]));
      else if (s === "style")
        t.style = Xa([t.style, n.style]);
      else if (za(s)) {
        const l = t[s], i = n[s];
        i && l !== i && !(B(l) && l.includes(i)) ? t[s] = l ? [].concat(l, i) : i : i == null && l == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Na(s) && (t[s] = i);
      } else s !== "" && (t[s] = n[s]);
  }
  return t;
}
function ze(e, t, a, n = null) {
  Ue(e, t, 7, [
    a,
    n
  ]);
}
const Yo = /* @__PURE__ */ Cl();
let Wl = 0;
function Qo() {
  return Wl;
}
function er(e, t, a) {
  const n = e.type, s = (t ? t.appContext : e.appContext) || Yo, l = {
    uid: Wl++,
    vnode: e,
    type: n,
    parent: t,
    appContext: s,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new ki(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(s.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: Ul(n, s),
    emitsOptions: Ll(n, s),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: se,
    // inheritAttrs
    inheritAttrs: n.inheritAttrs,
    // state
    ctx: se,
    data: se,
    props: se,
    attrs: se,
    slots: se,
    refs: se,
    setupState: se,
    setupContext: null,
    // suspense related
    suspense: a,
    suspenseId: a ? a.pendingId : 0,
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
  return l.ctx = { _: l }, l.root = t ? t.root : l, l.emit = Lo.bind(null, l), e.ce && e.ce(l), l;
}
let ye = null;
const tr = () => ye || Oe;
let Ra, ua;
{
  const e = qa(), t = (a, n) => {
    let s;
    return (s = e[a]) || (s = e[a] = []), s.push(n), (l) => {
      s.length > 1 ? s.forEach((i) => i(l)) : s[0](l);
    };
  };
  Ra = t(
    "__VUE_INSTANCE_SETTERS__",
    (a) => ye = a
  ), ua = t(
    "__VUE_SSR_SETTERS__",
    (a) => da = a
  );
}
const ca = (e) => {
  const t = ye;
  return Ra(e), e.scope.on(), () => {
    e.scope.off(), Ra(t);
  };
}, Ss = () => {
  ye && ye.scope.off(), Ra(null);
};
function Gl(e) {
  return e.vnode.shapeFlag & 4;
}
let da = !1;
function ar(e, t = !1, a = !1) {
  t && ua(t);
  const { props: n, children: s } = e.vnode, l = Gl(e);
  Ro(e, n, l, t), Bo(e, s, a || t);
  const i = l ? nr(e, t) : void 0;
  return t && ua(!1), i;
}
function nr(e, t) {
  const a = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, xo);
  const { setup: n } = a;
  if (n) {
    Ze();
    const s = e.setupContext = n.length > 1 ? lr(e) : null, l = ca(e), i = ha(
      n,
      e,
      0,
      [
        e.props,
        s
      ]
    ), o = Xs(i);
    if (Je(), l(), (o || e.sp) && !Jt(e) && Tl(e), o) {
      if (i.then(Ss, Ss), t)
        return i.then((r) => {
          ua(!0);
          try {
            As(e, r, t);
          } finally {
            ua(!1);
          }
        }).catch((r) => {
          Za(r, e, 0, void 0, !0), e.ssrRender = (c, d) => d("<!---->");
        });
      e.asyncDep = i;
    } else
      As(e, i);
  } else
    Zl(e);
}
function As(e, t, a) {
  j(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : J(t) && (e.setupState = pl(t)), Zl(e);
}
function Zl(e, t, a) {
  const n = e.type;
  e.render || (e.render = n.render || We);
  {
    const s = ca(e);
    Ze();
    try {
      ko(e);
    } finally {
      Je(), s();
    }
  }
}
const Jl = /* @__PURE__ */ Symbol(), sr = {
  get(e, t) {
    return ge(e, "get", ""), t === Jl ? e : e[t];
  }
};
function lr(e) {
  const t = (a) => {
    e.exposed = a || {};
  };
  return {
    attrs: new Proxy(e.attrs, sr),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function en(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(pl(zi(e.exposed)), {
    get(t, a) {
      if (a in t)
        return t[a];
      if (a in Yt)
        return Yt[a](e);
    },
    has(t, a) {
      return a in t || a in Yt;
    }
  })) : e.proxy;
}
function ir(e) {
  return j(e) && "__vccOpts" in e;
}
const ne = (e, t) => /* @__PURE__ */ Ki(e, t, da);
function or(e, t, a) {
  try {
    Fa(-1);
    const n = arguments.length;
    return n === 2 ? J(t) && !B(t) ? ra(t) ? $(e, null, [t]) : $(e, t) : $(e, null, t) : (n > 3 ? a = Array.prototype.slice.call(arguments, 2) : n === 3 && ra(a) && (a = [a]), $(e, t, a));
  } finally {
    Fa(1);
  }
}
const rr = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Hn;
const Ts = typeof window < "u" && window.trustedTypes;
if (Ts)
  try {
    Hn = /* @__PURE__ */ Ts.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Yl = Hn ? (e) => Hn.createHTML(e) : (e) => e, ur = "http://www.w3.org/2000/svg", dr = "http://www.w3.org/1998/Math/MathML", at = typeof document < "u" ? document : null, _s = at && /* @__PURE__ */ at.createElement("template"), hr = {
  insert: (e, t, a) => {
    t.insertBefore(e, a || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, a, n) => {
    const s = t === "svg" ? at.createElementNS(ur, e) : t === "mathml" ? at.createElementNS(dr, e) : a ? at.createElement(e, { is: a }) : at.createElement(e);
    return e === "select" && n && n.multiple != null && s.setAttribute("multiple", n.multiple), s;
  },
  createText: (e) => at.createTextNode(e),
  createComment: (e) => at.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => at.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, a, n, s, l) {
    const i = a ? a.previousSibling : t.lastChild;
    if (s && (s === l || s.nextSibling))
      for (; t.insertBefore(s.cloneNode(!0), a), !(s === l || !(s = s.nextSibling)); )
        ;
    else {
      _s.innerHTML = Yl(
        n === "svg" ? `<svg>${e}</svg>` : n === "mathml" ? `<math>${e}</math>` : e
      );
      const o = _s.content;
      if (n === "svg" || n === "mathml") {
        const r = o.firstChild;
        for (; r.firstChild; )
          o.appendChild(r.firstChild);
        o.removeChild(r);
      }
      t.insertBefore(o, a);
    }
    return [
      // first
      i ? i.nextSibling : t.firstChild,
      // last
      a ? a.previousSibling : t.lastChild
    ];
  }
}, cr = /* @__PURE__ */ Symbol("_vtc");
function fr(e, t, a) {
  const n = e[cr];
  n && (t = (t ? [t, ...n] : [...n]).join(" ")), t == null ? e.removeAttribute("class") : a ? e.setAttribute("class", t) : e.className = t;
}
const Ms = /* @__PURE__ */ Symbol("_vod"), mr = /* @__PURE__ */ Symbol("_vsh"), pr = /* @__PURE__ */ Symbol(""), gr = /(?:^|;)\s*display\s*:/;
function vr(e, t, a) {
  const n = e.style, s = oe(a);
  let l = !1;
  if (a && !s) {
    if (t)
      if (oe(t))
        for (const i of t.split(";")) {
          const o = i.slice(0, i.indexOf(":")).trim();
          a[o] == null && jt(n, o, "");
        }
      else
        for (const i in t)
          a[i] == null && jt(n, i, "");
    for (const i in a) {
      i === "display" && (l = !0);
      const o = a[i];
      o != null ? br(
        e,
        i,
        !oe(t) && t ? t[i] : void 0,
        o
      ) || jt(n, i, o) : jt(n, i, "");
    }
  } else if (s) {
    if (t !== a) {
      const i = n[pr];
      i && (a += ";" + i), n.cssText = a, l = gr.test(a);
    }
  } else t && e.removeAttribute("style");
  Ms in e && ((!s || t !== a) && (e[Ms] = l ? n.display : ""), e[mr] && (n.display = "none"));
}
const ba = /\s*!important$/;
function jt(e, t, a) {
  if (B(a))
    a.forEach((n) => jt(e, t, n));
  else if (a == null && (a = ""), t.startsWith("--"))
    ba.test(a) ? e.setProperty(t, a.replace(ba, ""), "important") : e.setProperty(t, a);
  else {
    const n = Vr(e, t);
    ba.test(a) ? e.setProperty(
      mt(n),
      a.replace(ba, ""),
      "important"
    ) : e[n] = a;
  }
}
const Os = ["Webkit", "Moz", "ms"], pn = {};
function Vr(e, t) {
  const a = pn[t];
  if (a)
    return a;
  let n = De(t);
  if (n !== "filter" && n in e)
    return pn[t] = n;
  n = Gs(n);
  for (let s = 0; s < Os.length; s++) {
    const l = Os[s] + n;
    if (l in e)
      return pn[t] = l;
  }
  return t;
}
function br(e, t, a, n) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && oe(n) && a === n;
}
const Cs = "http://www.w3.org/1999/xlink";
function Ls(e, t, a, n, s, l = wi(t)) {
  n && t.startsWith("xlink:") ? a == null ? e.removeAttributeNS(Cs, t.slice(6, t.length)) : e.setAttributeNS(Cs, t, a) : a == null || l && !Js(a) ? e.removeAttribute(t) : e.setAttribute(
    t,
    l ? "" : Ge(a) ? String(a) : a
  );
}
function Ps(e, t, a, n, s) {
  if (t === "innerHTML" || t === "textContent") {
    a != null && (e[t] = t === "innerHTML" ? Yl(a) : a);
    return;
  }
  const l = e.tagName;
  if (t === "value" && l !== "PROGRESS" && // custom elements may use _value internally
  !l.includes("-")) {
    const o = l === "OPTION" ? e.getAttribute("value") || "" : e.value, r = a == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(a);
    (o !== r || !("_value" in e)) && (e.value = r), a == null && e.removeAttribute(t), e._value = a;
    return;
  }
  let i = !1;
  if (a === "" || a == null) {
    const o = typeof e[t];
    o === "boolean" ? a = Js(a) : a == null && o === "string" ? (a = "", i = !0) : o === "number" && (a = 0, i = !0);
  }
  try {
    e[t] = a;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function Lt(e, t, a, n) {
  e.addEventListener(t, a, n);
}
function wr(e, t, a, n) {
  e.removeEventListener(t, a, n);
}
const Hs = /* @__PURE__ */ Symbol("_vei");
function yr(e, t, a, n, s = null) {
  const l = e[Hs] || (e[Hs] = {}), i = l[t];
  if (n && i)
    i.value = n;
  else {
    const [o, r] = Sr(t);
    if (n) {
      const c = l[t] = _r(
        n,
        s
      );
      Lt(e, o, c, r);
    } else i && (wr(e, o, i, r), l[t] = void 0);
  }
}
const xr = /(Once|Passive|Capture)$/, kr = /^on:?(?:Once|Passive|Capture)$/;
function Sr(e) {
  let t, a;
  for (; (a = e.match(xr)) && !kr.test(e); )
    t || (t = {}), e = e.slice(0, e.length - a[1].length), t[a[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : mt(e.slice(2)), t];
}
let gn = 0;
const Ar = /* @__PURE__ */ Promise.resolve(), Tr = () => gn || (Ar.then(() => gn = 0), gn = Date.now());
function _r(e, t) {
  const a = (n) => {
    if (!n._vts)
      n._vts = Date.now();
    else if (n._vts <= a.attached)
      return;
    const s = a.value;
    if (B(s)) {
      const l = n.stopImmediatePropagation;
      n.stopImmediatePropagation = () => {
        l.call(n), n._stopped = !0;
      };
      const i = s.slice(), o = [n];
      for (let r = 0; r < i.length && !n._stopped; r++) {
        const c = i[r];
        c && Ue(
          c,
          t,
          5,
          o
        );
      }
    } else
      Ue(
        s,
        t,
        5,
        [n]
      );
  };
  return a.value = e, a.attached = Tr(), a;
}
const Es = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Mr = (e, t, a, n, s, l) => {
  const i = s === "svg";
  t === "class" ? fr(e, n, i) : t === "style" ? vr(e, a, n) : za(t) ? Na(t) || yr(e, t, a, n, l) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Or(e, t, n, i)) ? (Ps(e, t, n), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Ls(e, t, n, i, l, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Cr(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !oe(n))) ? Ps(e, De(t), n, l, t) : (t === "true-value" ? e._trueValue = n : t === "false-value" && (e._falseValue = n), Ls(e, t, n, i));
};
function Or(e, t, a, n) {
  if (n)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Es(t) && j(a));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return Es(t) && oe(a) ? !1 : t in e;
}
function Cr(e, t) {
  const a = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!a)
    return !1;
  const n = De(t);
  return Array.isArray(a) ? a.some((s) => De(s) === n) : Object.keys(a).some((s) => De(s) === n);
}
const Fs = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return B(t) ? (a) => Sa(t, a) : t;
};
function Lr(e) {
  e.target.composing = !0;
}
function Ds(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const wa = /* @__PURE__ */ Symbol("_assign"), ya = /* @__PURE__ */ Symbol("_initialValue");
function vn(e, t, a) {
  return t && (e = e.trim()), a && (e = Un(e)), e;
}
const Ql = {
  created(e, { modifiers: { lazy: t, trim: a, number: n } }, s) {
    e.parentNode && (e.type === "text" ? e[ya] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[ya] = e.defaultValue.replace(/\r\n?/g, `
`))), e[wa] = Fs(s);
    const l = n || s.props && s.props.type === "number";
    Lt(e, t ? "change" : "input", (i) => {
      i.target.composing || e[wa](vn(e.value, a, l));
    }), (a || l) && Lt(e, "change", () => {
      e.value = vn(e.value, a, l);
    }), t || (Lt(e, "compositionstart", Lr), Lt(e, "compositionend", Ds), Lt(e, "change", Ds));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: a, number: n } }) {
    const s = t ?? "", l = e[ya];
    delete e[ya], l !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== l ? e[wa](vn(e.value, a, n)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: a, modifiers: { lazy: n, trim: s, number: l } }, i) {
    if (e[wa] = Fs(i), e.composing) return;
    const o = (l || e.type === "number") && !/^0\d/.test(e.value) ? Un(e.value) : e.value, r = t ?? "";
    if (o === r)
      return;
    const c = e.getRootNode();
    (c instanceof Document || c instanceof ShadowRoot) && c.activeElement === e && e.type !== "range" && (n && t === a || s && e.value.trim() === r) || (e.value = r);
  }
}, Pr = ["ctrl", "shift", "alt", "meta"], Hr = {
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
  exact: (e, t) => Pr.some((a) => e[`${a}Key`] && !t.includes(a))
}, ea = (e, t) => {
  if (!e) return e;
  const a = e._withMods || (e._withMods = {}), n = t.join(".");
  return a[n] || (a[n] = ((s, ...l) => {
    for (let i = 0; i < t.length; i++) {
      const o = Hr[t[i]];
      if (o && o(s, t)) return;
    }
    return e(s, ...l);
  }));
}, Er = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, Ua = (e, t) => {
  const a = e._withKeys || (e._withKeys = {}), n = t.join(".");
  return a[n] || (a[n] = ((s) => {
    if (!("key" in s))
      return;
    const l = mt(s.key);
    if (t.some(
      (i) => i === l || Er[i] === l
    ))
      return e(s);
  }));
}, Fr = /* @__PURE__ */ de({ patchProp: Mr }, hr);
let Rs;
function Dr() {
  return Rs || (Rs = No(Fr));
}
const Rr = ((...e) => {
  const t = Dr().createApp(...e), { mount: a } = t;
  return t.mount = (n) => {
    const s = Ir(n);
    if (!s) return;
    const l = t._component;
    !j(l) && !l.render && !l.template && (l.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = a(s, !1, Ur(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
});
function Ur(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Ir(e) {
  return oe(e) ? document.querySelector(e) : e;
}
const $r = ':host{--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--accent-ink: #1a1203;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;--sans: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;--mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;display:block;color:var(--fg);font:11px/1.35 var(--sans)}@media(prefers-color-scheme:dark){:host{--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--accent-ink: #1a1203;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}}:host([theme="light"]){--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;color-scheme:light}:host([theme="dark"]){--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}*{box-sizing:border-box}button,select,input{font:inherit;color:inherit}.lbl{font-size:10px;color:var(--muted);letter-spacing:.02em}:focus-visible{outline:2px solid var(--mod);outline-offset:1px}.scroller{overflow-x:auto}.device{background:var(--device);border:1px solid var(--line);border-radius:4px;overflow:hidden;min-width:1160px}.titlebar{display:flex;align-items:center;gap:10px;padding:5px 10px;background:var(--panel);border-bottom:1px solid var(--line)}.titlebar h1{font-size:12px;font-weight:700;margin:0;letter-spacing:.02em}.titlebar .sp{flex:1}.pill{border:1px solid var(--line);background:var(--inset);border-radius:3px;padding:2px 7px;cursor:pointer}.pill:disabled{opacity:.4;cursor:default}.pill[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}.onoff{width:10px;height:10px;border-radius:50%;background:var(--accent);display:inline-block}.voicedots{display:inline-flex;gap:3px}.voicedots i{width:6px;height:6px;border-radius:1px;background:var(--inset);border:1px solid var(--line)}.voicedots i.on{background:var(--accent);border-color:var(--accent)}.editor{display:grid;grid-template-columns:310px 210px minmax(0,1fr);gap:1px;background:var(--line)}.sec{background:var(--device);padding:10px 12px;display:flex;flex-direction:column;gap:10px;min-width:0}.sec h2{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin:0;font-weight:600;display:flex;justify-content:space-between;gap:8px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}.row.spread{justify-content:space-between}.banks{display:flex;flex-direction:column;gap:4px}.bank{display:grid;grid-template-columns:62px repeat(8,minmax(0,1fr));gap:2px;align-items:center}.bank .bl{font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}.eb{height:22px;border:1px solid var(--line);background:var(--inset);border-radius:2px;cursor:pointer;font-family:var(--mono);font-size:10px;padding:0}.eb:hover{border-color:var(--muted)}.eb[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:600}.engname{background:var(--inset);border-radius:3px;padding:6px 8px}.engname b{font-size:13px}.knob{display:flex;flex-direction:column;align-items:center;gap:2px;width:62px;-webkit-user-select:none;user-select:none}.knob .dial{cursor:ns-resize;touch-action:none;border-radius:50%}.knob .dial:focus-visible{outline-offset:-2px}.knob .kval{cursor:text}.knob .kedit{width:64px;border:1px solid var(--mod);color:var(--fg);outline:none;-webkit-user-select:text;user-select:text}.knob.big{width:86px}.knob.off{opacity:.35}.knob.off .dial,.knob.off .kval{cursor:default}.knob svg{display:block;overflow:visible}.knob .kname{font-size:10px;font-weight:600;text-align:center}.knob .ksub{font-size:9px;color:var(--muted);text-align:center;min-height:2.4em;line-height:1.2}.knob .kval{font-family:var(--mono);font-size:10px;background:var(--inset);border-radius:2px;padding:0 4px;min-width:40px;text-align:center;white-space:nowrap}.trk{fill:none;stroke:var(--knob-track);stroke-linecap:round}.val{fill:none;stroke:var(--accent);stroke-linecap:round}.modarc{fill:none;stroke:var(--mod);stroke-linecap:round;opacity:.85}.cap{fill:var(--panel);stroke:var(--line)}.ptr{stroke:var(--fg);stroke-width:2;stroke-linecap:round}.seg{display:inline-flex;border:1px solid var(--line);border-radius:3px;overflow:hidden}.seg button{border:0;background:var(--inset);padding:3px 7px;cursor:pointer;border-right:1px solid var(--line)}.seg button:last-child{border-right:0}.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);font-weight:600}.field{display:flex;flex-direction:column;gap:3px;align-items:flex-start}.stepper{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:3px;background:var(--inset)}.stepper button{border:0;background:transparent;width:20px;cursor:pointer}.stepper button:disabled{opacity:.35;cursor:default}.stepper span{min-width:34px;text-align:center;font-family:var(--mono)}.tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:-2px 0 0}.tabs button{border:1px solid var(--line);border-bottom:0;background:var(--inset);padding:4px 10px;border-radius:3px 3px 0 0;cursor:pointer;font-weight:600}.tabs button[aria-selected=true]{background:var(--panel);color:var(--fg);box-shadow:inset 0 2px 0 var(--accent)}.tabbody{background:var(--panel);border:1px solid var(--line);border-top:0;padding:10px;border-radius:0 0 3px 3px;min-width:0}.mxwrap{overflow-x:auto}table.mx{border-collapse:separate;border-spacing:2px}.mx th{font-weight:600;font-size:10px;padding:2px 4px;white-space:nowrap}.mx thead th{color:var(--muted);text-align:center}.mx thead th.grp{font-size:9px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid var(--line)}.mx tbody th{text-align:left;min-width:96px}.mx tbody th .sub{display:block;font-weight:400;font-size:9px;color:var(--muted)}.cell{width:44px;height:22px;background:var(--inset);border-radius:2px;position:relative;cursor:ns-resize;touch-action:none;-webkit-user-select:none;user-select:none;font-family:var(--mono);font-size:9.5px;text-align:center;line-height:22px;overflow:hidden}.cell .f{position:absolute;top:3px;bottom:3px;border-radius:1px}.cell .f.p{left:50%;background:var(--mod)}.cell .f.n{right:50%;background:var(--neg)}.cell .t{position:relative;color:var(--fg)}.cell.zero .t{color:transparent}.cell:hover,.cell.dragging{outline:1px solid var(--muted)}.cell .cedit{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;border:1px solid var(--mod);background:var(--panel);color:var(--fg);font:inherit;text-align:center;padding:0;outline:none}.cell.on .t{font-weight:600}.mxfoot{display:flex;gap:14px;align-items:flex-start;margin-top:10px}.modgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:8px}.mcard{background:var(--device);border:1px solid var(--line);border-radius:3px;padding:8px;display:flex;flex-direction:column;gap:6px}.mcard header{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:700;font-size:11px}.mcard header .row{gap:4px;align-items:center}.mcard svg.plot{width:100%;height:64px;background:var(--inset);border-radius:2px;display:block}.plot .curve{fill:none;stroke:var(--mod);stroke-width:1.6}.plot .area{fill:var(--mod);opacity:.15}.plot .mid{stroke:var(--line);stroke-dasharray:2 3}.mcard .row{gap:2px;justify-content:space-between;flex-wrap:nowrap}.mcard .knob{width:48px}select{background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:2px 4px}.num{width:52px;background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:1px 4px;font-family:var(--mono)}.internals{display:flex;flex-direction:column;gap:12px}.slots{display:flex;gap:10px;flex-wrap:wrap}.slot{display:inline-flex;align-items:center;gap:4px}.slotname,.badge{font-family:var(--mono);font-size:10px;font-weight:700;color:var(--accent-ink);background:var(--mod);border-radius:2px;padding:0 4px}.igrid{display:grid;grid-template-columns:repeat(6,74px);gap:12px 8px}.icell{position:relative;display:flex;justify-content:center}.icell .badge{position:absolute;top:0;right:2px}.icell .knob .kname{min-height:2.6em;line-height:1.25}tr.off th,tr.off .cell{opacity:.35}.info{font-size:11px;line-height:1.4;color:var(--fg);background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:6px 8px;height:7.6em;overflow-y:auto}.info b{font-weight:600;margin-right:2px}.info .hint{color:var(--muted)}.sec>.info{flex:1 1 auto;height:auto;min-height:7.6em}.info .inactive{display:block;margin-top:3px;color:var(--muted);font-style:italic}.engname{display:flex;align-items:center;gap:6px}.infoicon{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:50%;border:1px solid var(--muted);color:var(--muted);font:italic 600 10px/1 Georgia,serif;cursor:help;flex:none}.infoicon:hover,.infoicon:focus-visible{color:var(--accent);border-color:var(--accent);outline:none}', Br = /* @__PURE__ */ JSON.parse(`[{"id":0,"flags":1,"minValue":0,"maxValue":23,"defaultValue":8,"name":"Engine"},{"id":1,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Harmonics"},{"id":2,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Timbre"},{"id":3,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Morph"},{"id":4,"flags":3,"minValue":-48,"maxValue":48,"defaultValue":0,"name":"Coarse"},{"id":5,"flags":2,"minValue":-100,"maxValue":100,"defaultValue":0,"name":"Fine"},{"id":6,"flags":2,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Out/Aux"},{"id":7,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.8,"name":"Level"},{"id":8,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Note Mode"},{"id":9,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"LPG Mode"},{"id":10,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LPG Colour"},{"id":11,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LPG Decay"},{"id":12,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Accent"},{"id":13,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Voice Mode"},{"id":14,"flags":1,"minValue":1,"maxValue":16,"defaultValue":8,"name":"Voices"},{"id":15,"flags":0,"minValue":0,"maxValue":2000,"defaultValue":0,"name":"Glide"},{"id":16,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Time"},{"id":17,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Mod Amount"},{"id":18,"flags":1,"minValue":0,"maxValue":96,"defaultValue":48,"name":"Bend Range"},{"id":19,"flags":0,"minValue":20,"maxValue":300,"defaultValue":120,"name":"Tempo"},{"id":20,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"MIDI Mode"},{"id":100,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":2,"name":"Amp Attack"},{"id":101,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":300,"name":"Amp Decay"},{"id":102,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Amp Sustain"},{"id":103,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":200,"name":"Amp Release"},{"id":104,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp Attack Slope"},{"id":105,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Amp Decay Slope"},{"id":106,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Amp Release Slope"},{"id":107,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Amp Loop"},{"id":116,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":0,"name":"Env 2 Attack"},{"id":117,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":90,"name":"Env 2 Decay"},{"id":118,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Env 2 Sustain"},{"id":119,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":60,"name":"Env 2 Release"},{"id":120,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 Attack Slope"},{"id":121,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 2 Decay Slope"},{"id":122,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 2 Release Slope"},{"id":123,"flags":1,"minValue":0,"maxValue":2,"defaultValue":1,"name":"Env 2 Loop"},{"id":132,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":5,"name":"Env 3 Attack"},{"id":133,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":600,"name":"Env 3 Decay"},{"id":134,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.3,"name":"Env 3 Sustain"},{"id":135,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":400,"name":"Env 3 Release"},{"id":136,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 Attack Slope"},{"id":137,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 3 Decay Slope"},{"id":138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 3 Release Slope"},{"id":139,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Env 3 Loop"},{"id":200,"flags":1,"minValue":0,"maxValue":4,"defaultValue":0,"name":"LFO 1 Shape"},{"id":201,"flags":0,"minValue":0.01,"maxValue":40,"defaultValue":2.2,"name":"LFO 1 Rate"},{"id":202,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 1 Sync"},{"id":203,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 1 Amount"},{"id":204,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LFO 1 Shape Amount"},{"id":205,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 1 Phase"},{"id":206,"flags":0,"minValue":0,"maxValue":5000,"defaultValue":0,"name":"LFO 1 Fade In"},{"id":207,"flags":1,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 1 Retrigger"},{"id":208,"flags":1,"minValue":0,"maxValue":10,"defaultValue":6,"name":"LFO 1 Division"},{"id":216,"flags":1,"minValue":0,"maxValue":4,"defaultValue":4,"name":"LFO 2 Shape"},{"id":217,"flags":0,"minValue":0.01,"maxValue":40,"defaultValue":7,"name":"LFO 2 Rate"},{"id":218,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 2 Sync"},{"id":219,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 2 Amount"},{"id":220,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LFO 2 Shape Amount"},{"id":221,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 2 Phase"},{"id":222,"flags":0,"minValue":0,"maxValue":5000,"defaultValue":0,"name":"LFO 2 Fade In"},{"id":223,"flags":1,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 2 Retrigger"},{"id":224,"flags":1,"minValue":0,"maxValue":10,"defaultValue":6,"name":"LFO 2 Division"},{"id":1000,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Pitch"},{"id":1001,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Pitch"},{"id":1002,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Pitch"},{"id":1003,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Pitch"},{"id":1004,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Pitch"},{"id":1005,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Pitch"},{"id":1006,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Pitch"},{"id":1007,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Pitch"},{"id":1008,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Pitch"},{"id":1009,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Pitch"},{"id":1010,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Pitch"},{"id":1011,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Pitch"},{"id":1016,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Harmonics"},{"id":1017,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Harmonics"},{"id":1018,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Harmonics"},{"id":1019,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Harmonics"},{"id":1020,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Harmonics"},{"id":1021,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Harmonics"},{"id":1022,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Harmonics"},{"id":1023,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Harmonics"},{"id":1024,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Harmonics"},{"id":1025,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Harmonics"},{"id":1026,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Harmonics"},{"id":1027,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Harmonics"},{"id":1032,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Timbre"},{"id":1033,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Timbre"},{"id":1034,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Timbre"},{"id":1035,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Timbre"},{"id":1036,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Timbre"},{"id":1037,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Timbre"},{"id":1038,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Timbre"},{"id":1039,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Timbre"},{"id":1040,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Timbre"},{"id":1041,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Timbre"},{"id":1042,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Timbre"},{"id":1043,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Timbre"},{"id":1048,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Morph"},{"id":1049,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Morph"},{"id":1050,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Morph"},{"id":1051,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Morph"},{"id":1052,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Morph"},{"id":1053,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Morph"},{"id":1054,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Morph"},{"id":1055,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Morph"},{"id":1056,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Morph"},{"id":1057,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Morph"},{"id":1058,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Morph"},{"id":1059,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Morph"},{"id":1064,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Level"},{"id":1065,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Level"},{"id":1066,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Level"},{"id":1067,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Level"},{"id":1068,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Level"},{"id":1069,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.75,"name":"Velocity > Level"},{"id":1070,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Level"},{"id":1071,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Level"},{"id":1072,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Level"},{"id":1073,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Level"},{"id":1074,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Level"},{"id":1075,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Level"},{"id":1080,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Out/Aux"},{"id":1081,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Out/Aux"},{"id":1082,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Out/Aux"},{"id":1083,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Out/Aux"},{"id":1084,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Out/Aux"},{"id":1085,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Out/Aux"},{"id":1086,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Out/Aux"},{"id":1087,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Out/Aux"},{"id":1088,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Out/Aux"},{"id":1089,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Out/Aux"},{"id":1090,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Out/Aux"},{"id":1091,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Out/Aux"},{"id":1096,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Accent"},{"id":1097,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Accent"},{"id":1098,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Accent"},{"id":1099,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Accent"},{"id":1100,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Accent"},{"id":1101,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":1,"name":"Velocity > Accent"},{"id":1102,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Accent"},{"id":1103,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Accent"},{"id":1104,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Accent"},{"id":1105,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Accent"},{"id":1106,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Accent"},{"id":1107,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Accent"},{"id":1112,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > LPG Colour"},{"id":1113,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > LPG Colour"},{"id":1114,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > LPG Colour"},{"id":1115,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > LPG Colour"},{"id":1116,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > LPG Colour"},{"id":1117,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > LPG Colour"},{"id":1118,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > LPG Colour"},{"id":1119,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > LPG Colour"},{"id":1120,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > LPG Colour"},{"id":1121,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > LPG Colour"},{"id":1122,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > LPG Colour"},{"id":1123,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > LPG Colour"},{"id":1128,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > LPG Decay"},{"id":1129,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > LPG Decay"},{"id":1130,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > LPG Decay"},{"id":1131,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > LPG Decay"},{"id":1132,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > LPG Decay"},{"id":1133,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > LPG Decay"},{"id":1134,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > LPG Decay"},{"id":1135,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > LPG Decay"},{"id":1136,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > LPG Decay"},{"id":1137,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > LPG Decay"},{"id":1138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > LPG Decay"},{"id":1139,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > LPG Decay"},{"id":1144,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal A"},{"id":1145,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal A"},{"id":1146,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal A"},{"id":1147,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal A"},{"id":1148,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal A"},{"id":1149,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal A"},{"id":1150,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal A"},{"id":1151,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal A"},{"id":1152,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal A"},{"id":1153,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal A"},{"id":1154,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal A"},{"id":1155,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal A"},{"id":1160,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal B"},{"id":1161,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal B"},{"id":1162,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal B"},{"id":1163,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal B"},{"id":1164,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal B"},{"id":1165,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal B"},{"id":1166,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal B"},{"id":1167,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal B"},{"id":1168,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal B"},{"id":1169,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal B"},{"id":1170,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal B"},{"id":1171,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal B"},{"id":1176,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal C"},{"id":1177,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal C"},{"id":1178,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal C"},{"id":1179,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal C"},{"id":1180,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal C"},{"id":1181,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal C"},{"id":1182,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal C"},{"id":1183,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal C"},{"id":1184,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal C"},{"id":1185,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal C"},{"id":1186,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal C"},{"id":1187,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal C"},{"id":1192,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal D"},{"id":1193,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal D"},{"id":1194,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal D"},{"id":1195,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal D"},{"id":1196,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal D"},{"id":1197,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal D"},{"id":1198,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal D"},{"id":1199,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal D"},{"id":1200,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal D"},{"id":1201,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal D"},{"id":1202,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal D"},{"id":1203,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal D"},{"id":2000,"flags":0,"minValue":24,"maxValue":150,"defaultValue":120,"name":"Cutoff Span (st)"},{"id":2001,"flags":4,"minValue":4,"maxValue":200,"defaultValue":48,"name":"Max Resonance"},{"id":2002,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Drive (x)"},{"id":2003,"flags":4,"minValue":0.25,"maxValue":1,"defaultValue":0.5009999871253967,"name":"Sub Ratio (x)"},{"id":2004,"flags":4,"minValue":1000,"maxValue":18000,"defaultValue":12000,"name":"Max Cutoff (Hz)"},{"id":2005,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.125,"name":"Res Dead Zone"},{"id":2006,"flags":0,"minValue":0,"maxValue":0.20000000298023224,"defaultValue":0.02500000037252903,"name":"Stage 2 Q"},{"id":2007,"flags":0,"minValue":0,"maxValue":0.44999998807907104,"defaultValue":0.30000001192092896,"name":"Sub Onset"},{"id":2008,"flags":0,"minValue":0.5,"maxValue":0.9950000047683716,"defaultValue":0.9800000190734863,"name":"Max Pulse Width"},{"id":2009,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.4000000059604645,"name":"4-Pole Range"},{"id":2012,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2013,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2014,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2015,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2016,"flags":4,"minValue":1,"maxValue":24,"defaultValue":8,"name":"Max Index"},{"id":2017,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Mod Shape"},{"id":2018,"flags":0,"minValue":-0.49000000953674316,"maxValue":0.49000000953674316,"defaultValue":0.49000000953674316,"name":"Skew Range"},{"id":2019,"flags":0,"minValue":-12,"maxValue":12,"defaultValue":0,"name":"Mod Detune (st)"},{"id":2020,"flags":0,"minValue":1,"maxValue":3,"defaultValue":2,"name":"Index Curve"},{"id":2021,"flags":0,"minValue":0,"maxValue":4,"defaultValue":3.799999952316284,"name":"HF Taming"},{"id":2028,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2029,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2030,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2031,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2032,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2033,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2034,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2035,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2036,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2037,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2038,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2039,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2040,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2044,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2045,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2046,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2047,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2048,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2049,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2050,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2051,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2052,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2053,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2054,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2055,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2056,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2060,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2061,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2062,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2063,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2064,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2065,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2066,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2067,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2068,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2069,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2070,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2071,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2072,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2076,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2077,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2078,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2079,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2080,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Terrain Warp (x)"},{"id":2081,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Terrain Softness (x)"},{"id":2082,"flags":0,"minValue":0,"maxValue":2,"defaultValue":1.899999976158142,"name":"Offset Span"},{"id":2083,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.5,"name":"Aux PM Depth"},{"id":2084,"flags":0,"minValue":0,"maxValue":0.5,"defaultValue":0.10000000149011612,"name":"Min Radius"},{"id":2085,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.8999999761581421,"name":"Radius Span"},{"id":2086,"flags":0,"minValue":0,"maxValue":32,"defaultValue":8,"name":"HF Damping"},{"id":2092,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2093,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2094,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2095,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2096,"flags":4,"minValue":0.5,"maxValue":8,"defaultValue":2.200000047683716,"name":"Cutoff Offset (x)"},{"id":2097,"flags":4,"minValue":1,"maxValue":6,"defaultValue":1,"name":"Resonance"},{"id":2098,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Chorus Rate (x)"},{"id":2099,"flags":0,"minValue":0,"maxValue":1.399999976158142,"defaultValue":1,"name":"Chorus Depth (x)"},{"id":2100,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Saw 1' Level"},{"id":2101,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":1.5,"name":"Stereo Cutoff (x)"},{"id":2102,"flags":0,"minValue":0,"maxValue":0.6600000262260437,"defaultValue":0.33000001311302185,"name":"Crossfeed"},{"id":2103,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Chorus Floor"},{"id":2104,"flags":0,"minValue":36,"maxValue":126,"defaultValue":120,"name":"Cutoff Span (st)"},{"id":2105,"flags":4,"minValue":0.004999999888241291,"maxValue":1,"defaultValue":0.10000000149011612,"name":"Morph Response"},{"id":2108,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2109,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2110,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2111,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2112,"flags":0,"minValue":0.10000000149011612,"maxValue":0.8999999761581421,"defaultValue":0.5,"name":"Pulse Width"},{"id":2113,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"Sync Sweep"},{"id":2114,"flags":0,"minValue":0.10000000149011612,"maxValue":0.8999999761581421,"defaultValue":0.5099999904632568,"name":"PWM Low Ratio (x)"},{"id":2115,"flags":1,"minValue":2,"maxValue":8,"defaultValue":5,"name":"Bass Bits"},{"id":2116,"flags":1,"minValue":-3,"maxValue":1,"defaultValue":-1,"name":"Bass Octave (oct)"},{"id":2117,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":-1,"name":"Odd Voice Sign"},{"id":2124,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2125,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2126,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2127,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2128,"flags":0,"minValue":12,"maxValue":72,"defaultValue":48,"name":"Sync Range (st)"},{"id":2129,"flags":0,"minValue":-30,"maxValue":30,"defaultValue":1,"name":"Detune Beat (ct)"},{"id":2130,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.20000000298023224,"name":"Notch Depth"},{"id":2131,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.30000001192092896,"name":"Square Level"},{"id":2132,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Saw Level"},{"id":2133,"flags":4,"minValue":0.004999999888241291,"maxValue":0.5,"defaultValue":0.004999999888241291,"name":"Min Pulse Width"},{"id":2134,"flags":0,"minValue":0.800000011920929,"maxValue":1.5,"defaultValue":1.100000023841858,"name":"Saw PW Scale (x)"},{"id":2135,"flags":0,"minValue":0.20000000298023224,"maxValue":0.949999988079071,"defaultValue":0.5,"name":"Sync Onset"},{"id":2136,"flags":4,"minValue":1,"maxValue":32,"defaultValue":8,"name":"Square Fade (x)"},{"id":2137,"flags":0,"minValue":0.30000001192092896,"maxValue":0.949999988079071,"defaultValue":0.6600000262260437,"name":"Aux PW Onset"},{"id":2138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":1,"name":"Aux Difference"},{"id":2140,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2141,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2142,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2143,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2144,"flags":0,"minValue":0.05000000074505806,"maxValue":0.6000000238418579,"defaultValue":0.46000000834465027,"name":"Fold Range"},{"id":2145,"flags":0,"minValue":0.30000001192092896,"maxValue":0.699999988079071,"defaultValue":0.5,"name":"Fold Bias"},{"id":2146,"flags":0,"minValue":-0.44999998807907104,"maxValue":0.44999998807907104,"defaultValue":0.44999998807907104,"name":"Skew Range"},{"id":2147,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Aux Fold"},{"id":2148,"flags":0,"minValue":0,"maxValue":0.20000000298023224,"defaultValue":0.029999999329447746,"name":"Fold Floor"},{"id":2149,"flags":0,"minValue":0.05000000074505806,"maxValue":0.949999988079071,"defaultValue":0.5,"name":"Aux Skew"},{"id":2156,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2157,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2158,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2159,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2160,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":2,"name":"Max Index"},{"id":2161,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Feedback Depth"},{"id":2162,"flags":0,"minValue":-12,"maxValue":12,"defaultValue":0,"name":"Ratio Detune (st)"},{"id":2163,"flags":1,"minValue":0,"maxValue":3,"defaultValue":1,"name":"Sub Octave"},{"id":2164,"flags":0,"minValue":0,"maxValue":0.8999999761581421,"defaultValue":0.5,"name":"Chaos Depth"},{"id":2165,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.05000000074505806,"name":"Feedback Tone"},{"id":2166,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Sub PM Depth"},{"id":2167,"flags":0,"minValue":1,"maxValue":3,"defaultValue":2,"name":"Index Curve"},{"id":2172,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2173,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2174,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2175,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2176,"flags":0,"minValue":24,"maxValue":96,"defaultValue":84,"name":"Formant Span (st)"},{"id":2177,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Formant Spread (st)"},{"id":2178,"flags":0,"minValue":24,"maxValue":120,"defaultValue":96,"name":"Z Span (st)"},{"id":2179,"flags":4,"minValue":2,"maxValue":60,"defaultValue":15,"name":"Window Squeeze (x)"},{"id":2180,"flags":4,"minValue":2,"maxValue":60,"defaultValue":14.5,"name":"Window Stretch (x)"},{"id":2181,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1,"name":"Carrier Bleed (x)"},{"id":2182,"flags":0,"minValue":0,"maxValue":60,"defaultValue":24,"name":"Formant Base (st)"},{"id":2183,"flags":0,"minValue":0,"maxValue":2,"defaultValue":1,"name":"Formant 2 Level (x)"},{"id":2184,"flags":0,"minValue":0,"maxValue":96,"defaultValue":24,"name":"Shape Taming (x)"},{"id":2185,"flags":4,"minValue":0.05000000074505806,"maxValue":1,"defaultValue":0.30000001192092896,"name":"Low Cut (x)"},{"id":2188,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2189,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2190,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2191,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2192,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Bump Density"},{"id":2193,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":2,"name":"Max Slope"},{"id":2194,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Bump Phase"},{"id":2195,"flags":1,"minValue":4,"maxValue":24,"defaultValue":24,"name":"Partials"},{"id":2196,"flags":4,"minValue":0.0010000000474974513,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Min Slope"},{"id":2197,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.6000000238418579,"name":"Bump Narrowing"},{"id":2198,"flags":1,"minValue":0,"maxValue":4,"defaultValue":2,"name":"Peak Contrast"},{"id":2199,"flags":4,"minValue":0.00019999999494757503,"maxValue":1,"defaultValue":0.0010000000474974513,"name":"Spectral Rate"},{"id":2204,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2205,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2206,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2207,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2208,"flags":0,"minValue":0,"maxValue":7,"defaultValue":3,"name":"Step Zone"},{"id":2209,"flags":4,"minValue":1,"maxValue":64,"defaultValue":16,"name":"Step Sharpness (x)"},{"id":2210,"flags":4,"minValue":0.05000000074505806,"maxValue":8,"defaultValue":1,"name":"Tone (x)"},{"id":2211,"flags":1,"minValue":1,"maxValue":10,"defaultValue":5,"name":"Aux Bits"},{"id":2212,"flags":4,"minValue":0.10000000149011612,"maxValue":10,"defaultValue":1,"name":"Scan Speed (x)"},{"id":2213,"flags":4,"minValue":0.05000000074505806,"maxValue":5,"defaultValue":1,"name":"Knob Response (x)"},{"id":2220,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2221,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2222,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2223,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2224,"flags":0,"minValue":-0.30000001192092896,"maxValue":0.30000001192092896,"defaultValue":0,"name":"Crossover Shift"},{"id":2225,"flags":4,"minValue":5,"maxValue":200,"defaultValue":50,"name":"Crossfade Slope"},{"id":2226,"flags":4,"minValue":1,"maxValue":5,"defaultValue":2.1500000953674316,"name":"Organ Sweep"},{"id":2227,"flags":0,"minValue":0.20000000298023224,"maxValue":0.800000011920929,"defaultValue":0.5350000262260437,"name":"WT Scan Start"},{"id":2228,"flags":4,"minValue":1,"maxValue":6,"defaultValue":2.1500000953674316,"name":"WT Scan Span"},{"id":2229,"flags":0,"minValue":0.9700000286102295,"maxValue":1.0299999713897705,"defaultValue":1.003999948501587,"name":"Layer Detune (x)"},{"id":2230,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1,"name":"Fade Stagger (x)"},{"id":2231,"flags":0,"minValue":0,"maxValue":6,"defaultValue":3,"name":"Root Aux Gain"},{"id":2232,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.10000000149011612,"name":"Knob Response"},{"id":2236,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2237,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2238,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2239,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2240,"flags":4,"minValue":10,"maxValue":160,"defaultValue":40,"name":"Frame Rate (fps)"},{"id":2241,"flags":4,"minValue":0.5,"maxValue":6,"defaultValue":1.5,"name":"LPC Drive (x)"},{"id":2242,"flags":0,"minValue":0,"maxValue":48,"defaultValue":36,"name":"Formant Range (st)"},{"id":2243,"flags":4,"minValue":5,"maxValue":50,"defaultValue":20,"name":"Formant Q"},{"id":2244,"flags":0,"minValue":0,"maxValue":6,"defaultValue":2.5,"name":"SAM Shift Range (x)"},{"id":2245,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":2,"name":"LPC Clip"},{"id":2246,"flags":0,"minValue":0,"maxValue":90,"defaultValue":45,"name":"Stretch Slope (st)"},{"id":2247,"flags":4,"minValue":200,"maxValue":3000,"defaultValue":800,"name":"Glottal Tone (Hz)"},{"id":2248,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"SAM Buzz Cutoff (x)"},{"id":2252,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2253,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2254,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2255,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2256,"flags":0,"minValue":0,"maxValue":90,"defaultValue":48,"name":"Pitch Spread (st)"},{"id":2257,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Detune"},{"id":2258,"flags":4,"minValue":0.05000000074505806,"maxValue":2,"defaultValue":0.25,"name":"Grain Size"},{"id":2259,"flags":4,"minValue":0.10000000149011612,"maxValue":10,"defaultValue":1,"name":"Grain Rate (x)"},{"id":2260,"flags":4,"minValue":1,"maxValue":64,"defaultValue":16,"name":"Burst Speed"},{"id":2261,"flags":0,"minValue":0.4000000059604645,"maxValue":1,"defaultValue":0.800000011920929,"name":"Burst Decay"},{"id":2262,"flags":0,"minValue":0.800000011920929,"maxValue":1,"defaultValue":0.9700000286102295,"name":"Size Stagger"},{"id":2263,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1.5,"name":"Grain Jitter"},{"id":2264,"flags":0,"minValue":1,"maxValue":4,"defaultValue":3,"name":"Spread Curve"},{"id":2268,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2269,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2270,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2271,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2272,"flags":0,"minValue":-48,"maxValue":48,"defaultValue":0,"name":"Clock Floor (st)"},{"id":2273,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Band Spread (st)"},{"id":2274,"flags":0,"minValue":60,"maxValue":128,"defaultValue":120,"name":"Resonance Span (st)"},{"id":2275,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Filter Mode Shift"},{"id":2276,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Band Balance"},{"id":2277,"flags":0,"minValue":96,"maxValue":136,"defaultValue":128,"name":"Clock Ceiling (st)"},{"id":2278,"flags":4,"minValue":0.20000000298023224,"maxValue":2,"defaultValue":0.5,"name":"Q Floor"},{"id":2279,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Clock 2 Tracking"},{"id":2284,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2285,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2286,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2287,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2288,"flags":0,"minValue":0,"maxValue":96,"defaultValue":48,"name":"Pitch Spread (st)"},{"id":2289,"flags":0,"minValue":60,"maxValue":132,"defaultValue":120,"name":"Resonance Span (st)"},{"id":2290,"flags":0,"minValue":24,"maxValue":96,"defaultValue":72,"name":"Density Span (st)"},{"id":2291,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.800000011920929,"name":"Reverb Mix"},{"id":2292,"flags":1,"minValue":1,"maxValue":16,"defaultValue":6,"name":"Particles"},{"id":2293,"flags":0,"minValue":36,"maxValue":84,"defaultValue":60,"name":"Density Base (st)"},{"id":2294,"flags":4,"minValue":0.25,"maxValue":16,"defaultValue":1,"name":"Post LP Ratio (x)"},{"id":2295,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":0.5,"name":"Post LP Q"},{"id":2296,"flags":4,"minValue":200,"maxValue":16000,"defaultValue":12000,"name":"Pitch Ceiling (Hz)"},{"id":2297,"flags":0,"minValue":0,"maxValue":0.699999988079071,"defaultValue":0.5,"name":"Reverb Decay"},{"id":2298,"flags":0,"minValue":0.30000001192092896,"maxValue":0.800000011920929,"defaultValue":0.625,"name":"Reverb Diffusion"},{"id":2299,"flags":0,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.75,"name":"Reverb Brightness"},{"id":2300,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2301,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2302,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2303,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2304,"flags":0,"minValue":24,"maxValue":96,"defaultValue":60,"name":"Decay Span (st)"},{"id":2305,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Brightness Span (st)"},{"id":2306,"flags":0,"minValue":-0.949999988079071,"maxValue":0.949999988079071,"defaultValue":-0.6179999709129333,"name":"Stiffness"},{"id":2307,"flags":4,"minValue":0.10000000149011612,"maxValue":4,"defaultValue":1,"name":"Burst Length (cyc)"},{"id":2308,"flags":4,"minValue":1,"maxValue":16,"defaultValue":4,"name":"Exciter Ratio (x)"},{"id":2309,"flags":0,"minValue":24,"maxValue":96,"defaultValue":72,"name":"Exciter Range (st)"},{"id":2310,"flags":0,"minValue":0,"maxValue":24,"defaultValue":12,"name":"Damping Floor (st)"},{"id":2311,"flags":0,"minValue":0.019999999552965164,"maxValue":0.25,"defaultValue":0.22499999403953552,"name":"Stretch"},{"id":2312,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.10000000149011612,"name":"Jitter Depth"},{"id":2313,"flags":0,"minValue":0,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Buzz Depth"},{"id":2314,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Accent Tone"},{"id":2315,"flags":4,"minValue":1,"maxValue":16,"defaultValue":8,"name":"Bow Level"},{"id":2316,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2317,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2318,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2319,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2320,"flags":0,"minValue":0,"maxValue":0.5,"defaultValue":0.014999999664723873,"name":"Strike Position"},{"id":2321,"flags":4,"minValue":50,"maxValue":5000,"defaultValue":500,"name":"Decay Base"},{"id":2322,"flags":0,"minValue":0.8500000238418579,"maxValue":1,"defaultValue":0.9800000190734863,"name":"Stiffness Decay"},{"id":2323,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.15000000596046448,"name":"High Mode Sustain"},{"id":2324,"flags":0,"minValue":24,"maxValue":96,"defaultValue":60,"name":"Mallet Range (st)"},{"id":2325,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":1.5,"name":"Mallet Q"},{"id":2326,"flags":4,"minValue":0.029999999329447746,"maxValue":0.5,"defaultValue":0.11999999731779099,"name":"Strike Level"},{"id":2327,"flags":1,"minValue":1,"maxValue":8,"defaultValue":3,"name":"Anchor Partial"},{"id":2328,"flags":1,"minValue":4,"maxValue":24,"defaultValue":24,"name":"Modes"},{"id":2329,"flags":4,"minValue":1,"maxValue":16,"defaultValue":4,"name":"Bow Level"},{"id":2330,"flags":0,"minValue":40,"maxValue":100,"defaultValue":79.69999694824219,"name":"Decay Span"},{"id":2331,"flags":4,"minValue":0.0010000000474974513,"maxValue":1,"defaultValue":0.009999999776482582,"name":"Structure Slew"},{"id":2332,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2333,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2334,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2335,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2336,"flags":4,"minValue":0.20000000298023224,"maxValue":5,"defaultValue":1,"name":"Click Width (ms)"},{"id":2337,"flags":0,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Click Level"},{"id":2338,"flags":4,"minValue":0.05000000074505806,"maxValue":2,"defaultValue":0.20000000298023224,"name":"Click Tail (ms)"},{"id":2339,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.07999999821186066,"name":"Click Leak"},{"id":2340,"flags":4,"minValue":1,"maxValue":30,"defaultValue":6,"name":"Attack FM Time (ms)"},{"id":2341,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1.7000000476837158,"name":"Attack FM Depth"},{"id":2342,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.07999999821186066,"name":"Self FM Depth"},{"id":2343,"flags":0,"minValue":0,"maxValue":2,"defaultValue":0.800000011920929,"name":"Retrigger Bump"},{"id":2344,"flags":4,"minValue":300,"maxValue":5000,"defaultValue":1500,"name":"Resonance"},{"id":2345,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Drive Floor"},{"id":2346,"flags":0,"minValue":0,"maxValue":8,"defaultValue":3.5,"name":"Aux FM Depth"},{"id":2347,"flags":4,"minValue":1,"maxValue":30,"defaultValue":5,"name":"Aux Transient (ms)"},{"id":2348,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2349,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2350,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2351,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2352,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Shell Stretch (x)"},{"id":2353,"flags":4,"minValue":4,"maxValue":40,"defaultValue":16,"name":"Wire Tone (x)"},{"id":2354,"flags":0,"minValue":24,"maxValue":72,"defaultValue":50,"name":"Wire Decay Span (st)"},{"id":2355,"flags":4,"minValue":1,"maxValue":3,"defaultValue":1.4700000286102295,"name":"Aux Body Ratio (x)"},{"id":2356,"flags":4,"minValue":500,"maxValue":8000,"defaultValue":2000,"name":"Shell Q"},{"id":2357,"flags":4,"minValue":0.05000000074505806,"maxValue":1,"defaultValue":0.25,"name":"Overtone Decay"},{"id":2358,"flags":4,"minValue":0.20000000298023224,"maxValue":5,"defaultValue":1,"name":"Click Width (ms)"},{"id":2359,"flags":0,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Click Level"},{"id":2360,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Shell Drive (x)"},{"id":2361,"flags":0,"minValue":0,"maxValue":8,"defaultValue":4,"name":"Aux FM Depth"},{"id":2362,"flags":4,"minValue":1,"maxValue":40,"defaultValue":7,"name":"Aux FM Time (ms)"},{"id":2363,"flags":0,"minValue":0,"maxValue":150,"defaultValue":40,"name":"Aux Hold (ms)"},{"id":2364,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2365,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2366,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2367,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2368,"flags":4,"minValue":0.5,"maxValue":8,"defaultValue":2,"name":"Metal Pitch (x)"},{"id":2369,"flags":0,"minValue":48,"maxValue":108,"defaultValue":84,"name":"Decay Span (st)"},{"id":2370,"flags":4,"minValue":50,"maxValue":1000,"defaultValue":150,"name":"Tone Base (Hz)"},{"id":2371,"flags":4,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Band Q"},{"id":2372,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Cluster Spread (x)"},{"id":2373,"flags":0,"minValue":36,"maxValue":96,"defaultValue":72,"name":"Tone Span (st)"},{"id":2374,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"HPF Ratio (x)"},{"id":2375,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"Noise Clock (x)"},{"id":2376,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.5,"name":"Choke Level"},{"id":2377,"flags":0,"minValue":0,"maxValue":60,"defaultValue":36,"name":"Choke Span (st)"},{"id":2378,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Ring Mod Upper (x)"},{"id":2379,"flags":4,"minValue":0.0010000000474974513,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Ring Mod Knee"},{"id":2380,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2381,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2382,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2383,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"}]`), zr = {
  parameters: Br
}, Yn = zr.parameters, tn = new Map(Yn.map((e) => [e.id, e])), V = {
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
}, re = {
  attack: 0,
  decay: 1,
  sustain: 2,
  release: 3,
  attackSlope: 4,
  decaySlope: 5,
  releaseSlope: 6,
  loop: 7
}, fe = {
  shape: 0,
  rate: 1,
  sync: 2,
  amount: 3,
  skew: 4,
  phase: 5,
  fadeIn: 6,
  retrigger: 7,
  division: 8
}, ei = 1, Nr = 4, qt = (e, t) => 100 + 16 * e + t, ti = (e, t) => 200 + 16 * e + t, kt = (e, t) => 1e3 + 16 * e + t, Ta = [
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
], jr = [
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
], Vn = ["A", "B", "C", "D"], Ia = 2e3, ai = (e, t) => Ia + 16 * e + t, _a = (e, t) => ai(e, 12 + t), qr = 9;
function ni(e) {
  const t = [];
  for (let a = 0; a < 12; a++) {
    const n = tn.get(ai(e, a));
    if (!n) continue;
    const s = /^(.*?)(?: \((.+)\))?$/.exec(n.name);
    t.push({ k: a, id: n.id, name: s[1], unit: s[2] ?? "", info: n });
  }
  return t;
}
const Us = ["1/32", "1/16T", "1/16", "1/8T", "1/8", "1/4T", "1/4", "1/2", "1 bar", "2 bar", "4 bar"], Xr = ["Sine", "Triangle", "Saw", "Square", "Random"];
function si() {
  const e = {};
  for (const t of Yn) e[t.id] = t.defaultValue;
  return e;
}
function En(e, t) {
  const a = tn.get(e);
  if (!a || !Number.isFinite(t)) return NaN;
  let n = Math.min(a.maxValue, Math.max(a.minValue, t));
  return a.flags & 1 && (n = Math.round(n)), n;
}
function Is(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e, a = t && typeof t == "object" && "values" in t ? t.values : t;
  if (!a || typeof a != "object") throw new Error("Plaits state must be an object of parameter values");
  const n = si();
  for (const [s, l] of Object.entries(a)) {
    const i = En(Number(s), Number(l));
    Number.isNaN(i) || (n[Number(s)] = i);
  }
  return n;
}
function $s(e, t) {
  const a = {};
  for (const n of Yn) {
    const s = e[n.id];
    s !== void 0 && s !== n.defaultValue && (a[String(n.id)] = s);
  }
  return { format: "plaits-browser", version: 1, ...t ? { name: t } : {}, values: a };
}
const rt = -135, $t = 135;
function $a(e, t, a, n) {
  const s = (n - 90) * Math.PI / 180;
  return [e + a * Math.cos(s), t + a * Math.sin(s)];
}
function bn(e, t, a, n, s) {
  s < n && ([n, s] = [s, n]), s - n < 0.5 && (s = n + 0.5);
  const [l, i] = $a(e, t, a, n), [o, r] = $a(e, t, a, s);
  return `M${l.toFixed(2)} ${i.toFixed(2)}A${a} ${a} 0 ${s - n > 180 ? 1 : 0} 1 ${o.toFixed(2)} ${r.toFixed(2)}`;
}
function Kr(e, t) {
  return e = Math.min(1, Math.max(0, e)), t >= 0 ? 1 - Math.pow(1 - e, 1 + 3 * t) : Math.pow(e, 1 - 3 * t);
}
function Pe(e) {
  const t = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/i.exec(e.replace(",", "."));
  if (!t) return NaN;
  const a = Number(t[0]);
  return /^\s*k/i.test(e.slice(t.index + t[0].length)) ? a * 1e3 : a;
}
const Xe = {
  format: (e) => `${Math.round(e * 100)}%`,
  parse: (e) => Pe(e) / 100
}, Ma = {
  format: (e) => `${e > 0 ? "+" : ""}${Math.round(e * 100)}`,
  parse: (e) => Pe(e) / 100
}, ta = {
  format: (e) => e < 1e3 ? `${e.toFixed(e < 10 ? 1 : 0)} ms` : `${(e / 1e3).toFixed(2)} s`,
  // "250", "250 ms", "1.5 s"
  parse: (e) => {
    const t = e.replace(/[-+\d.,\s]/g, "").toLowerCase();
    return t === "s" || t === "sec" ? Pe(e) * 1e3 : Pe(e);
  }
}, Wr = { format: (e) => `${e > 0 ? "+" : ""}${e} st`, parse: Pe }, Gr = { format: (e) => `${e > 0 ? "+" : ""}${Math.round(e)} ct`, parse: Pe }, Zr = {
  format: (e) => e <= 0 ? "-inf" : `${(20 * Math.log10(e)).toFixed(1)} dB`,
  parse: (e) => /inf/i.test(e) ? 0 : Math.pow(10, Pe(e) / 20)
}, Jr = { format: (e) => `${e < 10 ? e.toFixed(2) : e.toFixed(1)} Hz`, parse: Pe }, Yr = { format: (e) => `${Math.round(e * 360)}°`, parse: (e) => Pe(e) / 360 }, Qr = {
  format: (e) => Math.abs(e) < 5e-3 ? "Both" : e < 0 ? `Out ${Math.round(-e * 100)}` : `Aux ${Math.round(e * 100)}`,
  // "both", "out 30", "aux 30", or a signed -100..100
  parse: (e) => {
    if (/both/i.test(e)) return 0;
    const t = Math.abs(Pe(e)) / 100;
    return /out/i.test(e) ? -t : /aux/i.test(e) ? t : Pe(e) / 100;
  }
}, eu = {
  format: (e) => Us[e] ?? "",
  parse: (e) => {
    const t = e.replace(/\s+/g, "").toLowerCase(), a = Us.findIndex((n) => n.replace(/\s+/g, "").toLowerCase() === t);
    return a < 0 ? NaN : a;
  }
};
function tu(e, t = !1) {
  return {
    format: (a) => {
      const n = Math.abs(a), s = t || n >= 100 ? a.toFixed(0) : n >= 10 ? a.toFixed(1) : n >= 1 ? a.toFixed(2) : a.toFixed(3);
      return e ? `${s} ${e}` : s;
    },
    parse: Pe
  };
}
const au = (e, t) => e.kind === "param" ? t.kind === "param" && e.id === t.id : t.kind === "algorithm" && e.engine === t.engine, Qe = Symbol("plaits-editor");
function nu(e) {
  const t = /* @__PURE__ */ Ga(si()), a = /* @__PURE__ */ Ae("Init"), n = /* @__PURE__ */ Ae(0), s = /* @__PURE__ */ Ae("matrix"), l = /* @__PURE__ */ Ae(null), i = /* @__PURE__ */ Ae(null), o = /* @__PURE__ */ new Map();
  let r = !1, c = 1, d = null;
  function p() {
    if (r = !1, !o.size) return;
    const v = [...o].map(([T, f]) => ({ id: T, value: f }));
    o.clear(), e.parameters(v, d ?? c++);
  }
  function _(v) {
    for (const [T, f] of Object.entries(v)) t[Number(T)] = f;
  }
  return {
    values: t,
    presetName: a,
    activity: n,
    tab: s,
    history: l,
    hover: i,
    /** Point the info areas at a control; `leave` clears it only if it is still the one shown. */
    setHover(v, T = !1) {
      if (T) {
        i.value && v && au(i.value, v) && (i.value = null);
        return;
      }
      i.value = v;
    },
    requestHistory: (v) => e.history(v),
    /** Start of a continuous edit (a knob or matrix drag): its reports share one gesture id. */
    beginGesture() {
      p(), d = c++;
    },
    endGesture() {
      p(), d = null;
    },
    get(v) {
      return t[v];
    },
    /** A user edit: stored and reported to the host (batched per task). */
    set(v, T) {
      const f = En(v, T);
      Number.isNaN(f) || t[v] === f || (t[v] = f, o.set(v, f), r || (r = !0, queueMicrotask(p)));
    },
    /** Total matrix depth on a target row, for the knob rings. */
    targetDepth(v) {
      let T = 0;
      for (let f = 0; f < Ta.length; ++f) T += Math.abs(t[kt(v, f)]);
      return T * t[V.modAmount];
    },
    /** A user-chosen whole patch: replaces everything and reports it. */
    applyPreset(v) {
      o.clear(), _(Is(v)), a.value = v.name ?? "Untitled", e.preset($s(t, a.value));
    },
    // Host-facing, silent.
    loadState(v) {
      _(Is(v));
      const T = typeof v == "string" ? JSON.parse(v) : v;
      a.value = T && typeof T.name == "string" ? T.name : "Untitled";
    },
    setParameters(v) {
      for (const { id: T, value: f } of v) {
        if (!tn.has(T)) continue;
        const x = En(T, f);
        Number.isNaN(x) || (t[T] = x);
      }
    },
    getState() {
      return $s(t, a.value);
    },
    getParameterValues() {
      const v = {};
      for (const [T, f] of Object.entries(t)) v[T] = f;
      return v;
    }
  };
}
const su = 200, lu = 10;
function li(e, t, a) {
  if (e.button !== 0) return;
  e.preventDefault();
  const n = e.currentTarget;
  try {
    n == null || n.setPointerCapture(e.pointerId);
  } catch {
  }
  let s = e.clientY, l = 0;
  const i = (r) => {
    if (r.pointerId !== e.pointerId) return;
    const c = s - r.clientY;
    s = r.clientY, l += (r.shiftKey ? c / lu : c) / su, t(l);
  }, o = (r) => {
    if (!(r instanceof PointerEvent && r.pointerId !== e.pointerId)) {
      window.removeEventListener("pointermove", i, !0), window.removeEventListener("pointerup", o, !0), window.removeEventListener("pointercancel", o, !0), window.removeEventListener("blur", o);
      try {
        n != null && n.hasPointerCapture(e.pointerId) && n.releasePointerCapture(e.pointerId);
      } catch {
      }
      a == null || a();
    }
  };
  window.addEventListener("pointermove", i, !0), window.addEventListener("pointerup", o, !0), window.addEventListener("pointercancel", o, !0), window.addEventListener("blur", o);
}
const iu = ["title"], ou = ["width", "height", "viewBox", "tabindex", "aria-disabled", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"], ru = ["stroke-width", "d"], uu = ["stroke-width", "d"], du = ["stroke-width", "d"], hu = ["cx", "cy", "r"], cu = ["x1", "y1", "x2", "y2"], fu = { class: "kname" }, mu = {
  key: 0,
  class: "ksub"
}, pu = ["aria-label", "onKeydown"], ae = /* @__PURE__ */ it({
  __name: "Knob",
  props: {
    disabled: { type: Boolean },
    disabledTitle: {},
    id: {},
    name: {},
    sub: {},
    size: {},
    curve: {},
    display: {},
    target: {},
    ringScale: {}
  },
  setup(e) {
    const t = e, a = _e(Qe), n = ne(() => tn.get(t.id)), s = ne(() => a.values[t.id]), l = ne(() => (n.value.flags & ei) !== 0), i = ne(() => t.curve ?? (n.value.flags & Nr ? "log" : void 0));
    function o(E) {
      const { minValue: I, maxValue: Q } = n.value;
      return i.value === "pow" ? Math.cbrt(Math.max(0, (E - I) / (Q - I))) : i.value === "log" ? Math.log(E / I) / Math.log(Q / I) : (E - I) / (Q - I);
    }
    function r(E) {
      const { minValue: I, maxValue: Q } = n.value;
      return E = Math.min(1, Math.max(0, E)), i.value === "pow" ? I + (Q - I) * E * E * E : i.value === "log" ? I * Math.pow(Q / I, E) : I + (Q - I) * E;
    }
    const c = ne(() => t.size === "big" ? 46 : t.size === "small" ? 26 : 32), d = ne(() => c.value + 8), p = ne(() => t.size === "big" ? 4 : 3), _ = ne(() => rt + Math.min(1, Math.max(0, o(s.value))) * ($t - rt)), v = ne(() => {
      const E = d.value / 2, I = c.value / 2, Q = p.value, pt = n.value.minValue < 0 && n.value.maxValue > 0 ? rt + o(0) * ($t - rt) : rt;
      let gt = "";
      if (t.target !== void 0) {
        const ee = a.targetDepth(t.target) * (t.ringScale ?? 1) * ($t - rt);
        ee > 0 && (gt = bn(E, E, I + Q + 1, Math.max(rt, _.value - ee), Math.min($t, _.value + ee)));
      }
      const [_t, Ft] = $a(E, E, I * 0.55, _.value), [fa, he] = $a(E, E, I - Q, _.value);
      return { c: E, r: I, w: Q, track: bn(E, E, I, rt, $t), value: bn(E, E, I, pt, _.value), mod: gt, ptr: { x1: _t, y1: Ft, x2: fa, y2: he } };
    }), T = /* @__PURE__ */ Ae(!1);
    function f(E) {
      if (E.button !== 0 || t.disabled) return;
      if (E.altKey) {
        a.set(t.id, n.value.defaultValue);
        return;
      }
      const I = o(s.value);
      T.value = !0, a.beginGesture();
      const Q = E.currentTarget;
      li(E, (ke) => a.set(t.id, r(I + ke)), () => {
        var ke;
        T.value = !1, (ke = Q.closest(".knob")) != null && ke.matches(":hover") || a.setHover({ kind: "param", id: t.id, name: t.name }, !0), a.endGesture();
      });
    }
    function x(E) {
      if (t.disabled) return;
      const I = E.key === "PageUp" || E.key === "PageDown" ? 0.1 : E.shiftKey ? 1e-3 : 0.01, Q = E.key === "ArrowUp" || E.key === "ArrowRight" || E.key === "PageUp" ? 1 : E.key === "ArrowDown" || E.key === "ArrowLeft" || E.key === "PageDown" ? -1 : 0;
      if (Q)
        a.set(t.id, l.value && I !== 0.1 ? s.value + Q : r(o(s.value) + Q * I));
      else if (E.key === "Home") a.set(t.id, n.value.minValue);
      else if (E.key === "End") a.set(t.id, n.value.maxValue);
      else if (E.key === "Delete" || E.key === "Backspace") a.set(t.id, n.value.defaultValue);
      else if (E.key === "Enter") H();
      else return;
      E.preventDefault();
    }
    const b = /* @__PURE__ */ Ae(!1), C = /* @__PURE__ */ Ae(""), z = /* @__PURE__ */ Ae();
    async function H() {
      var E, I;
      t.disabled || (C.value = t.display.format(s.value), b.value = !0, await Xn(), (E = z.value) == null || E.focus(), (I = z.value) == null || I.select());
    }
    function q() {
      if (!b.value) return;
      b.value = !1;
      const E = t.display.parse(C.value);
      Number.isFinite(E) && a.set(t.id, E);
    }
    function xe() {
      b.value = !1;
    }
    return (E, I) => (F(), D("div", {
      class: ht(["knob", { big: e.size === "big", dragging: T.value, off: e.disabled }]),
      title: e.disabled ? e.disabledTitle : void 0,
      onPointerenter: I[1] || (I[1] = (Q) => m(a).setHover({ kind: "param", id: e.id, name: e.name })),
      onPointerleave: I[2] || (I[2] = (Q) => !T.value && m(a).setHover({ kind: "param", id: e.id, name: e.name }, !0)),
      onFocusin: I[3] || (I[3] = (Q) => m(a).setHover({ kind: "param", id: e.id, name: e.name }))
    }, [
      (F(), D("svg", {
        class: "dial",
        width: d.value,
        height: d.value,
        viewBox: `0 0 ${d.value} ${d.value}`,
        tabindex: e.disabled ? -1 : 0,
        "aria-disabled": e.disabled || void 0,
        role: "slider",
        "aria-label": e.name,
        "aria-valuemin": n.value.minValue,
        "aria-valuemax": n.value.maxValue,
        "aria-valuenow": s.value,
        "aria-valuetext": e.display.format(s.value),
        onPointerdown: f,
        onDblclick: H,
        onKeydown: x
      }, [
        A("path", {
          class: "trk",
          "stroke-width": v.value.w,
          d: v.value.track
        }, null, 8, ru),
        A("path", {
          class: "val",
          "stroke-width": v.value.w,
          d: v.value.value
        }, null, 8, uu),
        v.value.mod ? (F(), D("path", {
          key: 0,
          class: "modarc",
          "stroke-width": v.value.w - 1,
          d: v.value.mod
        }, null, 8, du)) : Tt("", !0),
        A("circle", {
          class: "cap",
          cx: v.value.c,
          cy: v.value.c,
          r: v.value.r - v.value.w - 2
        }, null, 8, hu),
        A("line", {
          class: "ptr",
          x1: v.value.ptr.x1,
          y1: v.value.ptr.y1,
          x2: v.value.ptr.x2,
          y2: v.value.ptr.y2
        }, null, 8, cu)
      ], 40, ou)),
      A("div", fu, W(e.name), 1),
      e.sub !== void 0 ? (F(), D("div", mu, W(e.sub), 1)) : Tt("", !0),
      b.value ? xl((F(), D("input", {
        key: 1,
        ref_key: "input",
        ref: z,
        "onUpdate:modelValue": I[0] || (I[0] = (Q) => C.value = Q),
        class: "kval kedit",
        "aria-label": `${e.name} value`,
        onKeydown: [
          Ua(ea(q, ["prevent"]), ["enter"]),
          Ua(ea(xe, ["prevent"]), ["escape"])
        ],
        onBlur: q
      }, null, 40, pu)), [
        [Ql, C.value]
      ]) : (F(), D("div", {
        key: 2,
        class: "kval",
        onDblclick: H
      }, W(e.display.format(s.value)), 33))
    ], 42, iu));
  }
}), gu = { class: "mcard" }, vu = ["value", "aria-label"], Vu = ["value"], bu = ["viewBox"], wu = ["d"], yu = ["d"], xu = { class: "row" }, wn = 340, Bt = 64, ku = /* @__PURE__ */ it({
  __name: "EnvCard",
  props: {
    index: {},
    name: {}
  },
  setup(e) {
    const t = e, a = _e(Qe), n = (i) => qt(t.index, i), s = [[0, "Hold sustain"], [1, "Trigger (one-shot)"], [2, "Loop"]], l = ne(() => {
      const i = (b) => a.values[n(b)], o = i(re.attack), r = i(re.decay), c = i(re.sustain), d = i(re.release), p = i(re.loop) === 1 ? 0 : Math.max(60, 0.25 * (o + r + d)), _ = wn / (o + r + p + d || 1), v = (b) => Bt - 4 - b * (Bt - 8), T = [], f = (b, C, z, H, q, xe) => {
        for (let E = 0; E <= xe; E++) {
          const I = E / xe;
          T.push([(b + I * C) * _, v(z + (H - z) * Kr(I, q))]);
        }
      };
      f(0, o, 0, 1, i(re.attackSlope), 16), f(o, r, 1, c, i(re.decaySlope), 32), T.push([(o + r + p) * _, v(c)]), f(o + r + p, d, c, 0, i(re.releaseSlope), 32);
      const x = T.map((b, C) => `${C ? "L" : "M"}${b[0].toFixed(1)} ${b[1].toFixed(1)}`).join("");
      return { path: x, area: `${x}L${wn} ${Bt - 4}L0 ${Bt - 4}Z` };
    });
    return (i, o) => (F(), D("div", gu, [
      A("header", null, [
        A("span", null, W(e.name), 1),
        A("select", {
          value: m(a).values[n(m(re).loop)],
          "aria-label": `${e.name} loop mode`,
          onChange: o[0] || (o[0] = (r) => m(a).set(n(m(re).loop), Number(r.target.value)))
        }, [
          (F(), D(G, null, pe(s, ([r, c]) => A("option", {
            key: r,
            value: r
          }, W(c), 9, Vu)), 64))
        ], 40, vu)
      ]),
      (F(), D("svg", {
        class: "plot",
        viewBox: `0 0 ${wn} ${Bt}`,
        preserveAspectRatio: "none"
      }, [
        A("path", {
          class: "area",
          d: l.value.area
        }, null, 8, wu),
        A("path", {
          class: "curve",
          d: l.value.path
        }, null, 8, yu)
      ], 8, bu)),
      A("div", xu, [
        $(ae, {
          id: n(m(re).attack),
          name: "Attack",
          curve: "pow",
          display: m(ta)
        }, null, 8, ["id", "display"]),
        $(ae, {
          id: n(m(re).decay),
          name: "Decay",
          curve: "pow",
          display: m(ta)
        }, null, 8, ["id", "display"]),
        $(ae, {
          id: n(m(re).sustain),
          name: "Sustain",
          display: m(Xe)
        }, null, 8, ["id", "display"]),
        $(ae, {
          id: n(m(re).release),
          name: "Release",
          curve: "pow",
          display: m(ta)
        }, null, 8, ["id", "display"]),
        $(ae, {
          id: n(m(re).attackSlope),
          name: "A slope",
          size: "small",
          display: m(Ma)
        }, null, 8, ["id", "display"]),
        $(ae, {
          id: n(m(re).decaySlope),
          name: "D slope",
          size: "small",
          display: m(Ma)
        }, null, 8, ["id", "display"]),
        $(ae, {
          id: n(m(re).releaseSlope),
          name: "R slope",
          size: "small",
          display: m(Ma)
        }, null, 8, ["id", "display"])
      ])
    ]));
  }
}), Ba = [
  { short: "VA + VCF", description: "Classic waveshapes through a resonant filter", harmonics: "Resonance", timbre: "Cutoff", morph: "Shape / sub" },
  { short: "Phase dist.", description: "CZ-style phase distortion", harmonics: "Mod ratio", timbre: "Amount", morph: "Asymmetry" },
  { short: "6-op FM A", description: "DX7-style 6-operator FM, patch bank 1", harmonics: "Patch", timbre: "Mod level", morph: "Env stretch", accent: !0 },
  { short: "6-op FM B", description: "DX7-style 6-operator FM, patch bank 2", harmonics: "Patch", timbre: "Mod level", morph: "Env stretch", accent: !0 },
  { short: "6-op FM C", description: "DX7-style 6-operator FM, patch bank 3", harmonics: "Patch", timbre: "Mod level", morph: "Env stretch", accent: !0 },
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
  { short: "Speech", description: "Formant, SAM and LPC speech synthesis", harmonics: "Synth / bank", timbre: "Formant shift", morph: "Phoneme / word", accent: !0 },
  { short: "Swarm", description: "Eight detuned grains of saw or sine", harmonics: "Pitch spread", timbre: "Density", morph: "Grain length" },
  { short: "Filtered noise", description: "Clocked noise through resonant filters", harmonics: "LP · BP · HP", timbre: "Clock rate", morph: "Resonance" },
  { short: "Particle", description: "Random impulses through resonant filters and reverb", harmonics: "Freq spread", timbre: "Density", morph: "Reverb ↔ reso" },
  { short: "Inharmonic string", description: "Karplus-Strong strings with dispersion", harmonics: "Inharmonicity", timbre: "Brightness", morph: "Decay", accent: !0 },
  { short: "Modal", description: "24-mode resonator struck by a mallet", harmonics: "Material", timbre: "Brightness", morph: "Decay", accent: !0 },
  { short: "Bass drum", description: "OUT: analog 808-style · AUX: synthetic 909-style", harmonics: "Attack / drive", timbre: "Tone", morph: "Decay", accent: !0 },
  { short: "Snare drum", description: "OUT: analog 808-style · AUX: synthetic 909-style", harmonics: "Tone ↔ noise", timbre: "Mode balance", morph: "Decay", accent: !0 },
  { short: "Hi-hat", description: "Metallic square/ring-mod noise through filters", harmonics: "Metal ↔ noise", timbre: "HP cutoff", morph: "Decay", accent: !0 }
], Su = [
  { label: "Pitched", engines: [8, 9, 10, 11, 12, 13, 14, 15] },
  { label: "Perc", engines: [16, 17, 18, 19, 20, 21, 22, 23] },
  { label: "FW 1.2", engines: [0, 1, 2, 3, 4, 5, 6, 7] }
], Au = {
  0: {
    algorithm: "A classic subtractive voice: one virtual-analog oscillator that morphs between saw, square and narrow pulse, plus a square-wave sub oscillator, both mixed and soft-saturated into a resonant state-variable filter. The filter is two stacked stages, so it can act as a steep 4-pole or a gentler 2-pole lowpass, and its cutoff follows the played note.",
    harmonics: "Sets filter resonance and slope, with no resonance in the middle. Left adds resonance with a steep 4-pole lowpass and less drive, while right adds resonance with a gentler 2-pole slope.",
    timbre: "Filter cutoff, which tracks the note and sits at its pitch around 20% of the knob. Turning down closes it to two octaves below the note, and turning up opens it up to eight octaves higher.",
    morph: "Waveform and sub level, from saw with a loud sub on the left through pure saw, square at noon and a thin pulse at 75%. Full right widens back to square as the sub fades back in.",
    outAux: "OUT is the lowpass-filtered signal, 4-pole or 2-pole depending on Harmonics. AUX is a saturated 2-pole highpass taken from the same first filter stage, which gives a thin, buzzy version of the same sound.",
    accent: "This engine doesn't read accent directly. Velocity still shapes the note's level (and brightness, depending on the low-pass gate mode) through the gate that follows the engine.",
    internals: [
      "How many semitones Timbre sweeps the cutoff across, pivoting at the note's pitch. Lower values give a narrower, finer sweep, and higher values reach darker lows and brighter highs.",
      "How much resonance the filter reaches at either end of Harmonics. Lower values keep the peak gentle, and higher values give a sharp, whistling peak near self-oscillation.",
      "Gain into the soft-clipping stages around the filter, on both OUT and AUX. Below 1 is cleaner and quieter, and above 1 saturates harder for a thicker, grittier tone.",
      "Sub oscillator pitch relative to the main one. The default is one octave down with slow beating, 0.25 is two octaves down, and values near 1 are in unison.",
      "A ceiling on the filter cutoff in Hz, however far Timbre is turned up or however high the note is. Lowering it tames brightness on high notes and at the top of the sweep.",
      "Width of the resonance-free band around noon on Harmonics. Widening it enlarges the clean zone but lowers peak resonance, and zero brings resonance in as soon as you leave noon.",
      "Resonance of the second filter stage relative to the first, active only on the 4-pole left side of Harmonics. Raising it adds a second, sharper resonant emphasis.",
      "How far Morph must move from noon before the sub starts to sound, by default only in the outer fifth at each end. Lowering it brings the sub in sooner and louder at the extremes.",
      "How narrow the pulse gets at its thinnest, around 75% of Morph. Values near 1 give a very thin, nasal pulse, and 0.5 keeps the right half of Morph a plain square.",
      "Where on Harmonics the 4-pole slope starts fading to 2-pole. Raising it keeps the steep slope across more of the knob, and lowering it makes the filter mostly 2-pole."
    ]
  },
  1: {
    algorithm: "A sine is read through a phase bent by a second oscillator, warping the waveform the way Casio CZ synths did. On OUT the modulator is synced to each pitch cycle, so the result stays harmonic and sweeps like a resonant filter. On AUX it runs freely, giving plain phase modulation that turns bell-like or clangorous at non-integer ratios.",
    harmonics: "Modulator frequency relative to the note, from 0.5x to 8x, sticking briefly at useful ratios. On OUT this moves a resonant peak up the spectrum, and on AUX off-integer settings sound metallic.",
    timbre: "Amount of phase distortion, from a pure sine fully down to brighter, buzzier harmonics as you turn up. Most of the brightness arrives near the top of the knob.",
    morph: "Skews the modulating triangle from symmetric at the minimum to a steep ramp at the maximum, so the tone gets more lopsided and nasal. On OUT it also bends the main sine's phase, so it changes the tone slightly even when Timbre is at zero.",
    outAux: "OUT is CZ-style phase distortion with the modulator synced to the note, staying harmonic like a resonant sweep. AUX frees the modulator for plain phase modulation that can beat, ring or go inharmonic.",
    accent: "This engine ignores Accent, so velocity only affects it through the level and low-pass gate stage after the engine.",
    internals: [
      "Sets how strong the phase distortion is with Timbre fully up. Lower values keep the top of the Timbre range mellow, and higher values (up to 24) make it far harsher and noisier.",
      "Modulator waveform, from triangle at 0 (the smoothest default) through sawtooth at the middle to square at 1. Toward square the sound gets more hollow and edgy.",
      "Sets how far Morph skews the modulator. At the default 0.49 Morph covers nearly the whole range, smaller values narrow it, 0 turns Morph off, and negative values skew in the opposite direction.",
      "Shifts the modulator up or down by up to 12 semitones on top of Harmonics. On OUT this moves the resonant peak without detuning, and on AUX it adds beating and inharmonic tones.",
      "Shapes how Timbre maps to distortion amount: 1 is linear, 2 (default) is squared and 3 is cubic. Higher values keep more of the knob's travel soft and push the bright part toward the top.",
      "Reduces distortion as the modulator frequency rises, to limit harshness and aliasing. At 0 high notes are as bright as low ones, and raising it makes the top of the keyboard purer."
    ]
  },
  2: {
    algorithm: "A DX7-style synth where six sine operators modulate each other in one of 32 routings, each with its own envelope and ratio, loaded from a DX7 patch bank. Harmonics picks one of 32 patches, which play their own envelopes, so the Plaits low-pass gate is skipped. Two voices alternate so release tails can overlap.",
    harmonics: "Selects which of the 32 patches in the bank plays, in 32 steps from left to right (with a little hysteresis so it doesn't flicker between neighbours). A new patch takes effect on the next note.",
    timbre: "Raises or lowers the level of every modulator operator together, like a brightness control. The centre keeps the patch as stored, turning it down makes the sound softer and purer, and turning it up makes it brighter and harsher.",
    morph: "Rescales the patch's envelope times, with low values snappier and high values stretched out. With no trigger it instead scrubs to a fixed point along the envelope and LFO.",
    outAux: "OUT and AUX carry the same signal, the soft-clipped FM voice mix, so the Out/Aux knob makes no difference for this engine.",
    accent: "Accent works as DX7 key velocity and is read when each note starts. It changes each operator's level by that operator's velocity sensitivity in the patch, so a harder hit usually sounds brighter or louder, depending on the patch.",
    internals: [
      "Overall speed of all operator and pitch envelopes. Above 1x every envelope stage runs faster (shorter, plucky sounds), and below 1x they run slower, stretching attacks, decays and releases.",
      "Bends the ratios of keyboard-tracking operators, leaving fixed-frequency ones alone. At 1x ratios are as stored, and moving away turns clean harmonic tones bell-like or metallic.",
      "Added to the patch's operator feedback amount (0-7). Negative values reduce or remove the self-modulation for a cleaner tone, and positive values push it toward buzzy, noisy saw-like timbres.",
      "Sets how far the Timbre knob can move the modulator levels away from the patch's stored levels. At 0 Timbre does nothing, and higher values make Timbre sweep from very dull to very harsh.",
      "How far each step of the patch's per-operator detune setting moves that operator's pitch. At 0 all detune is removed for a static, pure sound, and raising it exaggerates the detuning into a wider chorus-like beating.",
      "Gain into the output soft clipper. Low values keep the FM sound clean and quieter, and turning it up makes it louder and adds saturation and distortion on loud patches.",
      "Only matters in drone mode (no trigger). It sets how many seconds of the envelope the Morph knob scrubs across: short spans keep Morph near the attack, and long spans let it reach far into the decay.",
      "Scales how strongly Accent (velocity) changes operator levels through the patch's velocity sensitivities. 16 matches the original DX7 response, 0 makes every note sound the same, and higher values make soft and hard notes differ much more.",
      "How far, in octaves of envelope speed, the Morph knob can speed up or slow down attacks and decays. At 0 Morph leaves them as stored (release is still affected), and larger values give Morph a more extreme range from snappy to very slow."
    ]
  },
  3: {
    algorithm: "A DX7-style synth where six sine operators modulate each other in one of 32 routings, each with its own envelope and ratio, loaded from a DX7 patch bank. Harmonics picks one of 32 patches, which play their own envelopes, so the Plaits low-pass gate is skipped. Two voices alternate so release tails can overlap.",
    harmonics: "Selects which of the 32 patches in the bank plays, in 32 steps from left to right (with a little hysteresis so it doesn't flicker between neighbours). A new patch takes effect on the next note.",
    timbre: "Raises or lowers the level of every modulator operator together, like a brightness control. The centre keeps the patch as stored, turning it down makes the sound softer and purer, and turning it up makes it brighter and harsher.",
    morph: "Rescales the patch's envelope times, with low values snappier and high values stretched out. With no trigger it instead scrubs to a fixed point along the envelope and LFO.",
    outAux: "OUT and AUX carry the same signal, the soft-clipped FM voice mix, so the Out/Aux knob makes no difference for this engine.",
    accent: "Accent works as DX7 key velocity and is read when each note starts. It changes each operator's level by that operator's velocity sensitivity in the patch, so a harder hit usually sounds brighter or louder, depending on the patch.",
    internals: [
      "Overall speed of all operator and pitch envelopes. Above 1x every envelope stage runs faster (shorter, plucky sounds), and below 1x they run slower, stretching attacks, decays and releases.",
      "Bends the ratios of keyboard-tracking operators, leaving fixed-frequency ones alone. At 1x ratios are as stored, and moving away turns clean harmonic tones bell-like or metallic.",
      "Added to the patch's operator feedback amount (0-7). Negative values reduce or remove the self-modulation for a cleaner tone, and positive values push it toward buzzy, noisy saw-like timbres.",
      "Sets how far the Timbre knob can move the modulator levels away from the patch's stored levels. At 0 Timbre does nothing, and higher values make Timbre sweep from very dull to very harsh.",
      "How far each step of the patch's per-operator detune setting moves that operator's pitch. At 0 all detune is removed for a static, pure sound, and raising it exaggerates the detuning into a wider chorus-like beating.",
      "Gain into the output soft clipper. Low values keep the FM sound clean and quieter, and turning it up makes it louder and adds saturation and distortion on loud patches.",
      "Only matters in drone mode (no trigger). It sets how many seconds of the envelope the Morph knob scrubs across: short spans keep Morph near the attack, and long spans let it reach far into the decay.",
      "Scales how strongly Accent (velocity) changes operator levels through the patch's velocity sensitivities. 16 matches the original DX7 response, 0 makes every note sound the same, and higher values make soft and hard notes differ much more.",
      "How far, in octaves of envelope speed, the Morph knob can speed up or slow down attacks and decays. At 0 Morph leaves them as stored (release is still affected), and larger values give Morph a more extreme range from snappy to very slow."
    ]
  },
  4: {
    algorithm: "A DX7-style synth where six sine operators modulate each other in one of 32 routings, each with its own envelope and ratio, loaded from a DX7 patch bank. Harmonics picks one of 32 patches, which play their own envelopes, so the Plaits low-pass gate is skipped. Two voices alternate so release tails can overlap.",
    harmonics: "Selects which of the 32 patches in the bank plays, in 32 steps from left to right (with a little hysteresis so it doesn't flicker between neighbours). A new patch takes effect on the next note.",
    timbre: "Raises or lowers the level of every modulator operator together, like a brightness control. The centre keeps the patch as stored, turning it down makes the sound softer and purer, and turning it up makes it brighter and harsher.",
    morph: "Rescales the patch's envelope times, with low values snappier and high values stretched out. With no trigger it instead scrubs to a fixed point along the envelope and LFO.",
    outAux: "OUT and AUX carry the same signal, the soft-clipped FM voice mix, so the Out/Aux knob makes no difference for this engine.",
    accent: "Accent works as DX7 key velocity and is read when each note starts. It changes each operator's level by that operator's velocity sensitivity in the patch, so a harder hit usually sounds brighter or louder, depending on the patch.",
    internals: [
      "Overall speed of all operator and pitch envelopes. Above 1x every envelope stage runs faster (shorter, plucky sounds), and below 1x they run slower, stretching attacks, decays and releases.",
      "Bends the ratios of keyboard-tracking operators, leaving fixed-frequency ones alone. At 1x ratios are as stored, and moving away turns clean harmonic tones bell-like or metallic.",
      "Added to the patch's operator feedback amount (0-7). Negative values reduce or remove the self-modulation for a cleaner tone, and positive values push it toward buzzy, noisy saw-like timbres.",
      "Sets how far the Timbre knob can move the modulator levels away from the patch's stored levels. At 0 Timbre does nothing, and higher values make Timbre sweep from very dull to very harsh.",
      "How far each step of the patch's per-operator detune setting moves that operator's pitch. At 0 all detune is removed for a static, pure sound, and raising it exaggerates the detuning into a wider chorus-like beating.",
      "Gain into the output soft clipper. Low values keep the FM sound clean and quieter, and turning it up makes it louder and adds saturation and distortion on loud patches.",
      "Only matters in drone mode (no trigger). It sets how many seconds of the envelope the Morph knob scrubs across: short spans keep Morph near the attack, and long spans let it reach far into the decay.",
      "Scales how strongly Accent (velocity) changes operator levels through the patch's velocity sensitivities. 16 matches the original DX7 response, 0 makes every note sound the same, and higher values make soft and hard notes differ much more.",
      "How far, in octaves of envelope speed, the Morph knob can speed up or slow down attacks and decays. At 0 Morph leaves them as stored (release is still affected), and larger values give Morph a more extreme range from snappy to very slow."
    ]
  },
  5: {
    algorithm: "A circle traced at the note's pitch is used as a path across a 2D terrain of hills and valleys, and the output is the terrain's height along that path. A bigger orbit crosses more of the landscape and adds harmonics. There are eight terrains, five mathematical and three built from Plaits' wavetables, with smooth blending between neighbours.",
    harmonics: "Chooses the terrain, crossfading smoothly between neighbours. The lower range covers five mathematical landscapes, and the last three positions are wavetable banks read as terrains.",
    timbre: "Size of the orbit, from a small circle with a soft, nearly pure tone up to a wide sweep with more harmonics. High notes are kept smaller so they don't get harsh.",
    morph: "Slides the orbit's centre from the terrain's left edge to near the right edge, squashing it into an ellipse near either edge. The middle of the knob gives a centred, full circle.",
    outAux: "OUT is the raw terrain height read along the orbit. AUX feeds that output, plus the orbit's own vertical motion, into the phase of a sine wave, so it is an FM-like variant that turns brighter and more metallic as Aux PM Depth goes up.",
    accent: "This engine ignores accent in its sound. Velocity only sets loudness through the level/LPG stage.",
    internals: [
      "How tightly packed the hills of the five mathematical terrains are, with the wavetable terrains unaffected. Above 1x the tone gets busier and brighter, and below 1x it smooths out.",
      "Rounds off the sharp peaks in mathematical terrains 2 to 5 (the first terrain and the wavetable terrains are unaffected). Lowering it makes the peaks steeper, with buzzier, harsher spikes, and raising it gives a smoother, mellower tone.",
      "How far Morph moves the orbit from the left edge. The default reaches almost to the right edge, 1.0 stops at the centre, and 0 keeps the orbit pinned to the left edge.",
      "Sets how strongly the AUX sine is phase-modulated by the terrain signal. At 0 AUX is silent, low values give a gentle sine-like tone, and higher values give a brighter, more clangorous FM sound.",
      "The orbit size when Timbre is at zero. Raising it keeps some harmonic content even at minimum Timbre, and at 0 the orbit shrinks to a point and the output goes static (silent apart from any DC offset).",
      "How much Timbre can grow the orbit on top of Min Radius (the total is capped at the terrain's edge). Raising it makes Timbre reach full size sooner and then flatten out, and lowering it limits how bright Timbre can get.",
      "Shrinks the orbit as notes get higher, to keep upper notes from getting harsh or aliasing. At 0 every note gets the same brightness, and raising it darkens high notes more."
    ]
  },
  6: {
    algorithm: "An emulation of a 1970s string machine: four chord notes each come from a divide-down organ oscillator stacking saw and square waves at several octaves. Two notes go left and two right, each side through a pitch-tracking low-pass filter. The result runs through a stereo ensemble chorus.",
    harmonics: "Picks the chord from 11 shapes in steps: octave, fifth, sus4, minor, minor 7, minor 9, minor 11, 6/9, major 9, major 7 and major. Small hysteresis keeps it from flickering between neighbouring chords.",
    timbre: "Opens the low-pass filter from dark (left) to bright (right) while setting the chorus. The chorus is off in the middle and stronger toward both ends, deepest at the right.",
    morph: "Crossfades through 11 organ-stop mixes, from plain sawtooth (left) through saw-and-square blends to plain square (right). Middle settings add brighter upper octaves.",
    outAux: "OUT carries the first and third chord notes and AUX the second and fourth, partly mixed and spread by the chorus. Together they form a stereo pair, and either alone is a thinner partial chord.",
    accent: "This engine ignores Accent. Velocity only changes the loudness through the level and low-pass gate path.",
    internals: [
      "Sets the filter cutoff as a multiple of the played pitch, so the whole Timbre sweep moves with it. Raise it for a brighter sound at every Timbre setting, or lower it for a darker, more muffled sound.",
      "Sets the resonance of the two low-pass filters. The default of 1 is smooth and resonance-free, and raising it adds a growing peak at the cutoff that whistles as you sweep Timbre.",
      "Scales the speed of both chorus LFOs, which default to about 0.75 Hz (slow sweep) and 6.6 Hz (fast shimmer). Lower values give a slow, lazy swirl, and higher values give a faster, more seasick warble.",
      "Scales how far the chorus delay times swing. At 0 the ensemble is a static, unmodulated doubling, and above the default of 1 the pitch wobble becomes more pronounced and detuned.",
      "Adds a sawtooth three octaves above each note (the 1-foot stop) on top of every registration. At the default of 0 it is off, and turning it up adds a bright, glassy top that Morph does not otherwise provide.",
      "Sets the cutoff of the AUX-side filter as a multiple of the OUT-side filter, so the two halves of the chord have different brightness. At 1 both sides match, above 1 the AUX side is brighter, and below 1 it is darker.",
      "Sets how much of each filtered side bleeds into the other before the chorus. At 0 OUT and AUX each hold only their own two chord notes for the widest stereo split, and at the maximum both sides carry the full chord almost equally.",
      "Sets a minimum chorus amount, so the dry zone around the centre of Timbre still gets some ensemble. At 0 the centre is completely dry, and at 1 the chorus is at full strength across the whole Timbre range.",
      "Sets how many semitones the filter cutoff travels over the full Timbre range (default 120, about ten octaves). Lower it for a narrower, finer sweep around the Cutoff Offset, or raise it for a more extreme range.",
      "Sets how quickly the registration follows the Morph knob. Low values make stop changes glide in slowly like a smooth crossfade, and high values make them follow almost instantly."
    ]
  },
  7: {
    algorithm: "Game-console pulse waves from hard-synced oscillator pairs, with a stepped NES-style triangle bass on the chord root. In gate mode, Harmonics picks a chord played as a five-voice block. In strike mode, each note-on steps a built-in arpeggiator through that chord, one voice at a time.",
    harmonics: "Picks the chord in 11 steps: octave, fifth, sus4, minor, minor 7th, minor 9th, minor 11th, 6/9, major 9th, major 7th and major. In strike mode a new chord is picked up on the next note-on.",
    timbre: "In gate mode it sets the voicing, moving notes into higher inversions as you turn it up. In strike mode it picks one of 12 arpeggio patterns (up, down, up-down, random) over 1, 2 or 4 octaves.",
    morph: "Sets the pulse waveshape, with a plain pulse at the middle. Turning down makes it thinner and more nasal, and turning up adds a rising hard sync for a bright, buzzy, vocal tone.",
    outAux: "OUT carries the pulse-wave chord or arpeggio, and AUX carries only the stepped triangle bass. Mix them for lead plus bass, or split them to process each separately.",
    accent: "This engine ignores Accent; velocity only changes the overall voice level.",
    internals: [
      "Sets the duty cycle of every pulse voice. The default 0.5 is a hollow square, and moving toward either end gives a thinner, more nasal pulse.",
      "Sets how far hard sync sweeps as Morph goes from the middle to the top. Lower values make the top half of Morph milder, and higher values make a wilder, screaming sweep.",
      "Sets how thin the pulse gets with Morph at the bottom, with the default giving an almost needle-thin pulse. Raising it makes the bottom half of Morph gentler, and lowering it more drastic.",
      "Sets the triangle bass resolution from 2 to 8 bits, with the default 5 matching the NES staircase. Fewer bits sound grittier and squarer, and more bits give a smoother triangle.",
      "Transposes the triangle bass in octaves from 3 down to 1 up, defaulting to one below. In strike mode it also follows the arpeggiator's octave jumps.",
      "Gate mode only: sets the polarity and level of every other chord voice. The default -1 inverts them, +1 gives a fuller sum, and values near 0 fade them out to thin the chord."
    ]
  },
  8: {
    algorithm: 'Two analog-style oscillator setups side by side. OUT mixes a pulse at the played pitch, which can be hard-synced, with a shape-changing saw that can be detuned. AUX subtracts one of two detuned, individually hard-synced oscillators from the other for a "monster sync" sound.',
    harmonics: "Detunes the second oscillator, with unison at the center. Turning away glides through and settles on a fifth, octave, octave plus fifth and two octaves, upward to the right and downward to the left.",
    timbre: "On OUT it fades in the pulse and widens it to a square, then past the middle sweeps hard sync up for a tearing sound. On AUX it sets hard sync on both oscillators, growing from none at zero.",
    morph: "On OUT it shapes the saw from soft triangle to bright saw, cuts in a growing notch above the middle, and fades the saw near the top. On AUX it goes triangle, saw, square, then thin pulse.",
    outAux: 'OUT is the pulse plus the detunable shaped saw, a classic two-oscillator mix. AUX is the pair of hard-synced oscillators with one subtracted from the other, which gives a harsher, more metallic "monster sync" timbre.',
    accent: "This engine ignores Accent. Velocity reaches it only through the overall level and low-pass gate after the engine.",
    internals: [
      "How far (in semitones) the hard-synced oscillators sweep when Timbre is fully up, on both the OUT pulse and the AUX pair. Lower values give a gentler, narrower sync sweep, and higher values give a wilder, more screaming one.",
      "Adds a small detune at the Harmonics intervals so the oscillators beat slowly there, leaving exact unison untouched. Zero locks the intervals, positive pulls them sharp and negative flat.",
      "Sets the height of the notch cut into the OUT saw once Morph passes the middle. Zero keeps it level with the saw's peak, and higher values make a deeper, hollower step.",
      "The volume of the pulse/square oscillator in the OUT mix. Turn it up to bring the pulse forward and down to leave mostly the saw.",
      "The volume of the shaped saw oscillator in the OUT mix. Turn it up to bring the saw forward and down to leave mostly the pulse.",
      "The narrowest pulse width the OUT pulse reaches at low Timbre settings. Raising it makes the bottom of the Timbre range less thin and nasal, and at the maximum the pulse stays a plain square with no width change.",
      "Scales how Morph sets the saw's slope point on OUT. Higher values reach a pure sawtooth sooner and push the notch later, while values below 1 never quite reach a full saw (it stays a lopsided triangle) and the notch starts earlier.",
      "The Timbre position where hard sync starts on the OUT pulse, the middle by default. Lower values start sync earlier with less pulse-width range, and higher values push it to the end of the knob.",
      "How fast the OUT pulse fades in as Timbre rises from zero. At the default it reaches full volume by about one-eighth of the knob, higher values bring it in almost at once, and 1 spreads the fade across the whole Timbre range.",
      "The Morph position where the AUX oscillators start narrowing from square to thin pulse, about two-thirds by default. Lower values start earlier and go further, and higher values leave little change.",
      "How the two synced oscillators are combined on AUX. At +1 the second is subtracted from the first for a hollow, phasey difference tone, at 0 you hear only the detuned oscillator, and at -1 they are added together for a fuller sum."
    ]
  },
  9: {
    algorithm: "One oscillator makes a slope wave, from triangle to near-sawtooth. It passes through a waveshaper that bends its curve, then a wavefolder that folds the peaks back for bright, metallic overtones. Shaping and folding are reduced on high notes to avoid aliasing.",
    harmonics: "Picks the waveshaping curve, unshaped at the centre. Turning down rounds the wave toward a sine and then a flat-topped shape, and turning up adds extra bumps per cycle for a hollower tone.",
    timbre: "Sets how hard the wave drives the wavefolder, from near the plain shaped wave at the bottom to many folds and bright, buzzy overtones at the top. AUX's analog-style folder also fades in as it rises.",
    morph: "Sets the symmetry of the source oscillator. At the bottom it is a symmetric triangle, and turning it up skews it toward a ramp or sawtooth, which adds even harmonics and changes how the folds fall across each cycle.",
    outAux: "OUT is the main wave after the waveshaper and wavefolder. AUX starts as a near-sine and, as Timbre rises, fades into a rougher, grittier analog-modelled folder.",
    accent: "This engine doesn't use Accent (velocity) for its tone. Velocity only sets loudness and brightness through the level and low-pass gate.",
    internals: [
      "Sets how much extra folding Timbre adds across its travel. Lower values make the Timbre sweep gentler and less bright at the top, and higher values let full Timbre reach deeper, more metallic folding.",
      "Offsets the signal into the folders, with the 0.5 default folding symmetrically. Moving it either way folds one half more, adding even harmonics and a lopsided, reedier tone.",
      "Sets how far Morph skews the oscillator from a triangle, by default up to near-sawtooth. Smaller values narrow the range, zero turns Morph off, and negative values give a reversed ramp.",
      "Sets how far Timbre fades AUX from its clean sine into the analog-style folder. At 0, AUX stays a smooth sine whatever Timbre does, and at the default of 1, full Timbre gives the fully folded sound.",
      "Sets the minimum folding at Timbre zero. Raising it makes the sound already folded and brighter with Timbre all the way down, and lowering it to 0 gives the cleanest, least-folded tone there.",
      "Sets the symmetry of the oscillator behind AUX's clean sine, which is pure at 0.5 and lopsided either way. You hear it mainly when Timbre or Aux Fold is low."
    ]
  },
  10: {
    algorithm: "Two sine operators: a modulator wobbles the phase of a carrier, adding sidebands that turn a plain sine into bell, metallic, reedy or clangy tones. A filtered copy of the output feeds back into the modulator for grit or chaos. A sub sine one or more octaves below is also phase-modulated by the carrier.",
    harmonics: "Sets the modulator-to-carrier frequency ratio, stepping from 0.5 to 8 through harmonic and inharmonic ratios. Integer ratios sound tonal, while in-between ratios sound bell-like and metallic.",
    timbre: "Sets the modulation index, how hard the modulator drives the carrier. Fully down gives a pure sine, and turning it up adds more and brighter sidebands.",
    morph: "Bipolar feedback, clean at center. Right feeds the output into the modulator's phase for a rougher, noisier tone, and left bends the modulator's frequency for unstable, chaotic sounds.",
    outAux: "OUT is the FM carrier, the main FM tone. AUX is a sine pitched one or more octaves below it (set by Sub Octave) that is phase-modulated by the carrier, which gives a thick sub-bass version of the same timbre.",
    accent: "This engine ignores Accent, so velocity only affects level, through the low-pass gate or VCA.",
    internals: [
      "Sets the modulation depth you get with Timbre fully up (default 2). Lower values keep the whole Timbre range mellow, and higher values, up to 8, push the top of the knob into very bright, harsh and noisy spectra.",
      "Sets how much phase feedback is applied when Morph is turned right of center. Zero turns the right half of Morph off, and higher values make it get gritty and noisy much faster.",
      "Shifts the modulator's pitch by up to 12 semitones either way on top of the Harmonics ratio. Small amounts give beating or shimmer, and larger amounts move ratios to often inharmonic intervals.",
      "Sets how many octaves below the carrier the AUX sub sine sits, in 4 steps from 0 to 3 (default 1). At 0 the sub plays at the same pitch as the carrier, and higher settings drop it further for deeper bass.",
      "Sets how strongly the modulator's frequency is bent when Morph is turned left of center. Zero turns the left half of Morph off, and higher values, up to 0.9, push it sooner into unstable, chaotic and pitch-smeared tones.",
      "Sets the brightness of the filtered output that drives Morph's feedback. Lower values give smoother feedback, and higher values give buzzier, more aggressive feedback and chaos.",
      "Sets how much the carrier phase-modulates the AUX sub sine, also following Timbre. At zero the sub is a pure sine, and turning it up adds the FM tone's brightness and growl.",
      "Shapes how Timbre ramps up the modulation index, from linear to cubic. Lower values bring brightness in early, and higher values keep most of the range subtle with the harsh part at the top."
    ]
  },
  11: {
    algorithm: "OUT is a formant oscillator: at the played pitch it fires a short grain each cycle, with a sine inside at a separate formant frequency, giving a vocal resonance that stays put as the note changes. Two of these at different formants are mixed. AUX is a CZ-style resonant waveform that sounds like a swept resonant filter without using one.",
    harmonics: "On OUT, the middle puts both formants together, and moving away pushes the second formant above or below the first. On AUX, it changes the Z waveform's character in three zones.",
    timbre: "Sweeps the resonance frequency. On OUT the formant moves from low to high independent of the note, like a vowel, while on AUX the resonance follows the note up to eight octaves above it.",
    morph: "On OUT, shapes the grain window from a thin pulse to a smooth bump, then to a sharp attack, then to a shortening falling window. On AUX, it changes the Z waveform's contour, altering its brightness and hollowness.",
    outAux: "OUT is the dual-formant grain sound, and AUX is a separate resonant-sync voice from the Z oscillator that follows the note. Both share the same knobs, and AUX is a little quieter.",
    accent: "This engine ignores Accent; velocity still sets loudness through the level and LPG.",
    internals: [
      "How far Timbre sweeps the OUT formant above Formant Base, in semitones. Lower values narrow the sweep so Timbre gives finer, vowel-like moves, and higher values reach brighter, more whistling formants at the top.",
      "The largest interval Harmonics can put between the two OUT formants, above or below the middle setting. At 0 the two formants stay together whatever Harmonics does, and higher values let Harmonics push them up to four octaves apart.",
      "How far Timbre sweeps the AUX resonance above the played note, in semitones. Lower values keep the AUX tone darker and closer to the fundamental, and higher values let Timbre reach a sharper, more piercing resonance.",
      "Only matters in the first third of Morph, setting how short the grain gets with Morph fully down. Higher values give a thinner, more nasal pulse, and lower values keep it wider and rounder.",
      "Only matters in the last third of Morph, setting how quickly the falling grain dies away near the top. Higher values give a shorter, clickier grain, and lower values keep a long, smooth fall.",
      "How much of the bare grain pulse leaks in under the OUT formants when Harmonics is below the middle. At 0 there is no leak and you hear only the formants, and higher values add a stronger, fuller body at the fundamental.",
      "The OUT formant frequency with Timbre fully down, as a fixed pitch that does not follow the note (24 is about 33 Hz). Raising it moves the whole Timbre sweep up, so the low end of the knob is less muddy but the darkest vowels are lost.",
      "Level of the second formant, the one Harmonics detunes, in the OUT mix. At 0 OUT has a single formant and Harmonics only changes the bleed, and turning it up past 1 makes the second formant louder than the first.",
      "How strongly Morph's effect on the OUT window is pulled back toward a smooth window on higher notes, to avoid harshness. At 0 Morph works fully at every pitch, and higher values start taming at lower notes.",
      "Cutoff of the high-pass filter on both OUT and AUX, as a fraction of the note frequency, so it follows the note. Low values keep the full bottom end, and higher values thin the sound until, at 1, the filter sits on the fundamental itself."
    ]
  },
  12: {
    algorithm: "Additive synthesis: the sound is built by mixing up to 24 pure sine-wave harmonics of the played note, and the knobs sculpt a loudness curve across them. That curve is a peak, centred on a chosen harmonic and as wide or narrow as you set, with an optional ripple of extra peaks and notches laid over it. The overall level stays constant, and spectral changes glide smoothly instead of clicking.",
    harmonics: "Adds a ripple across the spectrum. At zero you get one smooth peak, and turning it up splits it into more peaks and notches for vocal or comb-like tones.",
    timbre: "Moves the spectral peak along the harmonic series. Low values put the energy on the fundamental and lowest harmonics for a dark, round tone, and turning it up moves the energy to higher harmonics for a brighter, thinner, whistling tone.",
    morph: "Sets the spectral peak's width. Low values spread energy over many harmonics for a buzzy, saw-like tone, and turning it up narrows it to one or two harmonics for a sine-like tone.",
    outAux: "OUT is the full set of 24 consecutive harmonics. AUX uses the same spectral shape on a sparser, organ-drawbar-like set of only 8 harmonics (1, 2, 3, 4, 6, 8, 10 and 12), so it sounds hollower and more like a pipe or tonewheel organ.",
    accent: "The engine ignores Accent itself. Velocity only affects the sound through the shared low-pass gate envelope that follows the engine.",
    internals: [
      "Sets how many peaks and notches the Harmonics ripple can reach at full Harmonics. Raising it packs more, closer-spaced bumps into the spectrum for a busier, more comb-filtered tone; at 0 the Harmonics knob only widens the main peak.",
      "Sets how narrow the spectral peak gets with Morph turned fully up. Higher values let the top of Morph isolate a single harmonic as an almost pure sine; lower values keep a few neighbouring harmonics even at full Morph.",
      "Shifts where the Harmonics ripple places its peaks and notches relative to the main peak. Changing it decides whether the centre harmonic sits on a peak or in a notch, so it only matters when Harmonics is above zero.",
      "Sets how many harmonics (4 to 24, in whole steps) the OUT signal uses. Fewer partials give a darker, simpler tone and squeeze the Timbre sweep into a smaller range of harmonics; it does not change AUX.",
      "Sets how wide the spectral peak is with Morph at zero. Lower values give an even, flat, buzzy spectrum at the bottom of Morph; higher values keep a noticeable peak around the Timbre position even there.",
      "Sets how much turning up Harmonics also widens the main peak by cancelling out part of Morph. At 0 the two knobs work independently; higher values make high Harmonics settings spread the energy over more harmonics.",
      "Sets how sharp the spectral peaks are, in steps from 0 to 4. Higher steps make the loudest harmonics dominate even more, which gives starker, more resonant and whistly peaks; lower steps give a gentler, smoother spectrum.",
      "Sets how fast the harmonic levels follow knob changes. Low values (the default is low) make spectral changes glide smoothly over a short time; raising it makes them faster and more immediate, but they can sound steppy or zippery."
    ]
  },
  13: {
    algorithm: "One oscillator reads single-cycle waves from four banks of 8x8 grids, blending smoothly between neighbouring waves and banks. Timbre and Morph pick a grid position, and Harmonics picks the bank. Past the middle of Harmonics, the banks repeat in reverse with stepped wave switching for a more digital, glitchy character.",
    harmonics: "Selects the wave bank. The first half sweeps smoothly through four banks, and the second half goes back through them with waves snapping in steps instead of crossfading.",
    timbre: "Moves through the 8 waves along one axis of the current bank's 8×8 grid, crossfading smoothly between neighbours (or jumping in steps in the stepped zone of Harmonics).",
    morph: "Moves through the 8 waves along the other axis of the 8×8 grid, so Timbre and Morph together act like an X/Y pad over 64 waveforms; it crossfades or steps just like Timbre.",
    outAux: "OUT is the clean wavetable oscillator. AUX is the same signal reduced to a low bit depth (5 bits by default, set by Aux Bits), giving a gritty lo-fi version of the same wave.",
    accent: "This engine ignores Accent in its sound; velocity only affects the level through the low-pass gate/envelope stage, not the waveform.",
    internals: [
      "Sets where along Harmonics the stepped wave switching fades in, past the middle by default. Lower values bring it in earlier, and the maximum disables it entirely.",
      "In the stepped zone, sets how abruptly the oscillator jumps between waves. The minimum gives smooth crossfades, and turning it up makes hard, instant switches.",
      "Sets the cutoff of the filter that reconstructs the waveform from its stored form, tracking the played pitch. Lowering it darkens and softens the sound, raising it lets more upper harmonics through for a brighter, harsher tone.",
      "Bit depth of the AUX output, from 1 to 10 bits in whole steps (default 5). Fewer bits give a crunchier, noisier, more distorted lo-fi wave; more bits bring AUX closer to the clean OUT signal.",
      "How quickly the oscillator glides to a new grid position. Lower values smear changes into slow sweeps, and higher values make moves snap, mostly noticeable on low and middle notes.",
      "Smoothing on the Timbre, Morph and Harmonics controls. Turning it down makes knob moves and modulation slow, sweeping glides, and turning it up makes them react almost instantly."
    ]
  },
  14: {
    algorithm: "Plays a four-note chord on five voices, the extra one smoothing voicing changes. Each voice has an organ/string-machine layer mixing saw and square waves at several octaves, and a 15-wave wavetable layer. As Morph rises, each voice crossfades from organ to wavetable, one slightly after another.",
    harmonics: "Chooses the chord in 11 steps: octave, fifth, sus4, minor, minor 7, minor 9, minor 11, 6/9, major 9, major 7, major. The steps have a little hysteresis, so the chord does not flicker when the knob sits near a boundary.",
    timbre: "Sets inversion and voicing by moving chord notes up an octave one at a time, with smooth crossfades. Low values give a dark, close voicing and high values a bright, spread one.",
    morph: "The first half sweeps the organ layer from a bright saw-and-square mix down to a plain square. Around the middle voices crossfade to the wavetable layer, and the second half scans its 15 waves.",
    outAux: "OUT is the full chord. AUX is only the chord's root note (whichever voice holds the lowest chord tone in the current inversion), boosted so it can work as a separate bass line.",
    accent: "This engine ignores Accent. Velocity reaches the sound only through the voice's level/LPG.",
    internals: [
      "Moves the Morph point where voices change from organ to wavetable. Positive values move it higher so the organ lasts longer, and negative values bring the wavetable in sooner.",
      "Sets how quickly each voice crossfades from organ to wavetable as Morph passes the crossover. Low values give a long, gradual blend, and high values a near-instant switch.",
      "Sets how quickly the first part of Morph moves through the 8 organ registrations. Higher values reach the plain square sooner, and lower values cover fewer registrations before the wavetable takes over.",
      "Sets the Morph position where the wavetable scan leaves its first wave. Raising it delays the scan, and lowering it starts the scan earlier.",
      "Sets how quickly Morph moves through the 15 wavetable waves once the scan starts. Higher values reach the last wave before the knob is fully up, and lower values leave the last waves out of reach.",
      "Tunes the wavetable layer against the organ layer. The slightly sharp default makes them chorus during the crossfade, exactly 1 removes the beating, and values further from 1 detune audibly.",
      "Spreads the five voices' organ-to-wavetable switch points across Morph. At 0 all voices switch together, and higher values make the chord change one voice at a time.",
      "Sets the level of the root note sent to AUX. At 0 AUX is silent, higher values make the bass louder, and OUT is not affected.",
      "Sets the smoothing on Timbre and Morph. Low values make changes glide slowly, and high values follow the knobs almost instantly."
    ]
  },
  15: {
    algorithm: "Three generations of speech synthesis lie along Harmonics. First, a simple formant synth filters a buzzy pulse through vowel-tuned resonances, then a SAM-style synth (after the Commodore 64 program) sums three sine formants. Last, a Speak & Spell-style LPC synth filters a pulse-and-noise source and can glide between vowels or speak words from five banks.",
    harmonics: "Picks the synth, then the vocabulary. The first third crossfades from the formant synth to SAM to LPC vowels, and the upper two-thirds step through LPC vowels, consonants and five word banks.",
    timbre: "Shifts the formants, changing the apparent speaker size without changing pitch. In the word banks its low end also slows words down and its high end speeds them up.",
    morph: "Chooses the sound being spoken: it glides through vowels in the vowel zones and picks the word a new note speaks in the word banks. When notes are not struck, it scrubs continuously through the bank's speech frames.",
    outAux: "OUT is the finished voice after the formant or LPC filtering. AUX is the raw excitation before any vowel shaping, a vocal-flavoured buzz for further processing.",
    accent: "Accent (velocity by default) only matters in the LPC word-bank zones when notes are struck: it sets how loud each spoken word is. Everywhere else this engine ignores it.",
    internals: [
      "How many LPC speech frames play per second when words or consonants are spoken. Higher values make speech faster and more clipped, and lower values slow and smear it.",
      "How hard the pulse-and-noise source drives the LPC vocal-tract filter. Turning it up makes the LPC voice louder and pushes it into the clipper for a grittier sound, while turning it down gives a quieter, cleaner voice (LPC zones only).",
      "How far Timbre can shift the formants in the LPC zones, in total semitones spread evenly around Timbre's centre (default 36, so about plus or minus 18). At 0 Timbre no longer changes the size of the LPC voice.",
      "Resonance of the five vowel filters in the simple formant synth (the lowest part of Harmonics). Higher values give narrow, ringing, whistly vowels, and lower values give broader, buzzier, less distinct vowels.",
      "How far Timbre can raise the SAM formants. At 0 Timbre does nothing in the SAM zone, and higher values reach squeakier, chipmunk-like voices.",
      "Ceiling of the hard clipper inside the LPC filter. Lower values clip earlier for a harsher, more distorted, lo-fi voice, and higher values let peaks through cleanly (LPC zones only).",
      "How strongly the outer ends of Timbre change the speed of spoken LPC words, with low Timbre slowing them and high Timbre speeding them up. At 0 the effect is off.",
      "Tone of the buzzy pulse feeding the simple formant synth, from darker and muffled (lower) to brighter and buzzier (higher). It only matters in the lowest part of Harmonics, where it also shapes AUX.",
      "Cutoff, relative to pitch, of the filter thinning SAM's sawtooth buzz, where raising it gives a thinner, edgier buzz. It only changes AUX in the SAM zone, not OUT."
    ]
  },
  16: {
    algorithm: "Eight oscillators play the note, each jumping to new random pitch offsets around it like a swarm of grains. Low Morph gives short grains at fixed pitches, and high Morph merges them into continuous tones sliding between random pitches. Struck notes fire a burst that starts fast and slows down, while otherwise grains run freely at a steady rate.",
    harmonics: "How far the eight voices spread from the note. At zero they play in unison, and turning it up widens the random pitch scatter and the detune, with the low end staying close to unison.",
    timbre: "Grain density, meaning how often each voice picks a new random pitch. Low settings change pitch rarely, high settings make a buzzing cloud, and in strike mode it sets how fast each burst runs.",
    morph: "Grain length, from short, clicky grains at low values to longer, smoother ones as you turn it up. Near the top they become continuous tones gliding between random pitches.",
    outAux: "OUT is the swarm played as eight band-limited sawtooth waves, which sounds bright and buzzy. AUX is the same swarm, with the same pitches and grains, played as pure sine waves, which sounds softer and glassier.",
    accent: "This engine ignores Accent. Velocity reaches it only through the output level and the low-pass gate, not through the swarm itself.",
    internals: [
      "The widest random pitch offset a voice can reach with Harmonics fully up. Lower values keep the swarm in a narrow cluster around the note, and higher values throw grains much further apart.",
      "A fixed detune between the eight voices that is added on top of the random pitch scatter and grows with Harmonics. At zero the voices only differ by their random offsets; turning it up adds a thick chorus-like beating that stays put.",
      "Scales grain length across Morph. Raising it gives shorter, choppier grains and starts gliding higher up Morph, while lowering it gives longer grains and starts gliding sooner.",
      "Multiplies the grain density set by Timbre, from a tenth to ten times the normal rate. Lower values make the pitch changes slow and sparse, and higher values make them frantic.",
      "In strike note mode only: how fast the grains fire right at the start of each note. Higher values give a faster, more explosive scatter at the attack, and lower values start the burst gently.",
      "In strike mode only, how much each burst slows from grain to grain. Low values settle quickly onto frozen pitches, and higher values keep it busy longer or even make it speed up.",
      "Makes each voice's grains a bit longer than the last. At 1 all voices match, and lower values spread their lengths so some glide while others still play short grains.",
      "Only when not in strike note mode: how much each grain's length is randomised in the free-running cloud. At zero the grains tick at a steady, regular rate, and turning it up makes their timing irregular (and somewhat faster on average).",
      "The response curve of the Harmonics knob, from 1 (linear) to 4. Lower values spread the voices apart early in the knob's travel, and higher values keep the low end close to unison so that subtle detune is easier to dial in."
    ]
  },
  17: {
    algorithm: "Two sample-and-hold noise sources run at a clock rate you set, from a slow, steppy random stream up to smooth white noise. One goes through a note-tuned resonant filter that fades from low-pass to band-pass to high-pass, and both feed two band-pass filters, one at the note and one shifted by Harmonics. Triggered notes restart the noise clocks.",
    harmonics: "On OUT, it fades the filter from low-pass (left) through band-pass (centre) to high-pass (right). On AUX, it moves the second peak from below the note to above it, meeting the first at the centre.",
    timbre: "Sets how fast the noise is resampled. Low values give slow, steppy random noise that sounds grainy or bitcrushed, and turning it up smooths it into full-band white noise near the top.",
    morph: "Sets the filter resonance for all the filters. Low values give broad, breathy noise, and turning it up narrows the filters until they ring and whistle at the pitch, almost like a sine tone at the top.",
    outAux: "OUT is the clocked noise through the filter that Harmonics sweeps. AUX sums two band-pass filters, one at the note and one offset by Harmonics, for a two-peak, vowel-like noise.",
    accent: "This engine ignores Accent, so velocity only changes loudness through the level/LPG stage, not the timbre.",
    internals: [
      "Sets the slowest clock rate, reached with Timbre fully left. Lowering it allows slower, more stepped noise, and raising it keeps the noise smooth across the whole knob.",
      "How far Harmonics moves the second band-pass peak on AUX away from the note, in either direction. At 0 both peaks stay on the same pitch, and larger values push them further apart.",
      "Sets how much resonance Morph adds on top of the Q Floor. Lowering it caps the resonance so the filters never fully whistle, and raising it lets Morph push them further into ringing.",
      "Offsets the low-pass/band-pass/high-pass fade that Harmonics controls on OUT. Negative values push toward low-pass and positive toward high-pass, with no effect on AUX.",
      "Sets the mix of the two band-pass peaks on AUX. Negative values fade out the second, offset peak and positive values fade out the first peak at the note, with both at full level at 0.",
      "Sets the fastest clock rate, which is what Timbre gives fully right. Lowering it keeps some grit and steppiness at the top of the knob, and raising it makes the top of the knob pure white noise sooner.",
      "Sets the resonance with Morph fully left, and it scales the whole Morph range. Lower values make the low end broader and softer, and higher values make all of the filters sharper and more ringing.",
      "How far the second noise clock on AUX follows the second band-pass pitch. At 1 it moves with that pitch, and toward 0 it stays at the main clock rate."
    ]
  },
  18: {
    algorithm: "Random clicks excite resonant band-pass filters tuned near the note, each with a random pitch offset. Several particle voices are summed, low-pass filtered and can be sent through a diffuse reverb. Results range from crackle and rain to pitched droplets and chime-like clouds, and a trigger makes every particle fire at once.",
    harmonics: "How far each ping's pitch is randomly scattered around the note. At zero every ping rings at the note pitch, and turning it up spreads them wider, up to the Pitch Spread limit.",
    timbre: "How many impulses fire, from sparse, separate ticks at the bottom to a dense, noisy crackle at the top. The rate rises slowly at first and quickly toward the top of the knob.",
    morph: "Split in two halves around the center, which gives dry, softly filtered clicks. Turning it left adds more and longer reverb, while turning it right makes the filters more resonant, so each impulse rings as a clearer pitched ping.",
    outAux: "OUT is the resonant pings through the low-pass filter and reverb, softly limited. AUX is the raw impulse stream with no resonance or reverb, useful as crackly noise or a trigger source.",
    accent: "This engine does not use Accent (velocity) to change its timbre. Velocity only changes loudness, through the level and low-pass gate.",
    internals: [
      "The largest random pitch offset Harmonics can reach, in semitones either side of the note (default 4 octaves). Lower values keep pings near the note, and higher values let them land far above and below.",
      "How quickly resonance builds as Morph moves right of center. Higher values make the pings ring sharper and longer, and it has no effect at or left of center.",
      "How much Timbre can raise the impulse rate above the Density Base. Lower values keep the full Timbre range sparse, and higher values let the top of Timbre reach a much denser, noise-like crackle.",
      "The largest wet share of the reverb, reached when Morph is fully left. Lower values keep the left half drier, 1 makes it fully wet at full left, and it has no effect when Morph is at or right of center.",
      "How many particle voices run at once (the hardware uses 6). The total rate stays about the same, but more particles give a richer cloud of pitches and fewer a sparser texture.",
      "The impulse rate with Timbre at zero, which also raises or lowers the whole Timbre range. Lower values give fewer, sparser ticks and higher values make even the bottom of Timbre busy.",
      "The cutoff of the low-pass filter on OUT, as a multiple of the played note's frequency (default 1x, the note pitch). Lower values make OUT darker and duller, and higher values let the brighter, higher pings and click edges through.",
      "Resonance of the low-pass filter on OUT. The default 0.5 is smooth and flat, and raising it adds a resonant peak at the cutoff that emphasizes the played pitch.",
      "The highest frequency any randomly pitched ping is allowed to reach. Lowering it keeps the scattered pitches out of the treble so the cloud sounds darker, especially with high notes or wide Harmonics.",
      "How long the reverb tail rings as Morph moves left of center. Higher values give longer, washier tails and lower values a short room.",
      "How strongly the reverb smears each impulse. Lower values leave discrete echoes and a grainier tail, and higher values blur clicks into a smooth wash.",
      "How much treble survives in the reverb tail. Lower values sound dark and muffled, and higher values bright and sparkly."
    ]
  },
  19: {
    algorithm: "A plucked string model: a short noise burst, or in sustained mode a stream of bow-like impulses, excites a tuned delay loop with a damping filter. Three strings take turns, so each new note rings on its own string while earlier ones decay. Extra loop processing adds either sitar-like bridge buzz or stiffness that makes bell- or piano-like inharmonic partials.",
    harmonics: "Below about 24% it adds sitar-like buzz, and around 25% the string is clean and harmonic. Higher up, stiffness stretches the partials into bell- or piano-like tones, with rattly pitch jitter near the top.",
    timbre: "Brightness, with most change in the upper half. Turning it up gives a brighter, more metallic pluck, and in sustained mode it makes the bow impulses denser.",
    morph: "Decay: low values damp the string quickly for short, dull plucks, and turning it up lets it ring longer and brighter. Above 95% it crossfades into near-infinite sustain.",
    outAux: "OUT is the three ringing strings. AUX is just the filtered excitation (noise burst or bow impulses) before it enters the strings, giving a dry click or noise layer.",
    accent: "Accent (velocity by default) pushes brightness and decay up by an amount set by Accent Tone, so harder notes ring brighter and longer. In sustained mode it also scales the bow loudness.",
    internals: [
      "How far Morph raises the string's damping cutoff over its range. Larger values make the top of Morph ring much longer and brighter than the bottom.",
      "How much Timbre also brightens the damping filter inside the string, not just the excitation. At 0 Timbre only changes the attack, and higher values make it brighten the whole ringing tone and lengthen the high partials.",
      "Strength and direction of the stiffness that bends partials away from harmonic, when Harmonics is above center. Near zero sounds like a plain string, and flipping the sign bends partials the other way.",
      "How long the noise burst that plucks the string lasts, measured in cycles of the note. Short values give a crisp click-like pluck, and longer values give a noisier, scraped or strummed attack (strike mode only).",
      "Center frequency of the pluck's noise filter, as a multiple of the note's pitch. Higher values make the attack brighter and more percussive, and lower values make it softer and more thumb-like.",
      "How wide (in semitones) Timbre sweeps the pluck's noise filter around that center. Larger values give a bigger contrast between dark and bright plucks, and smaller values keep the attack similar across the knob.",
      "Lowest cutoff of the string's damping filter, in semitones above the note, reached when Timbre and Morph are at minimum. Lower values make low settings duller and shorter, and higher values keep some brightness and ring even at the bottom.",
      "How much of the string loop the stiffness stage takes in the upper half of Harmonics. Higher values give a more inharmonic, bell-like tone and lower values a milder one.",
      "Amount of random pitch wobble added in the top zone of Harmonics (above roughly 82%). Higher values make the string more unstable, noisy and rattly, and 0 removes the jitter.",
      "How strongly the curved bridge shortens the string when it swings hard, in the lower zone of Harmonics (below about 24%). Higher values give a stronger sitar-like buzz and twang, and 0 removes it.",
      "How much Accent (velocity) pushes brightness and decay toward their maximum. At 0 velocity doesn't change the tone at all, and higher values make hard notes much brighter and longer-ringing than soft ones.",
      "Loudness of the random impulses that drive the string in sustained mode, mostly heard at low Timbre. Higher values bow harder and louder, and it does nothing in strike mode."
    ]
  },
  20: {
    algorithm: "A bank of up to 24 tuned resonant filters models a struck or bowed object such as a string, bar, plate or bell. In strike mode each note sends a short mallet click into them. In drone mode they are fed continuously with random grains, so the object keeps ringing as if bowed or rubbed.",
    harmonics: "Sets the material by spacing the partials. The low end squeezes them, about a quarter up they are harmonic like a string, and higher stretches them through wood and metal bars into bells and plates.",
    timbre: "Low values give a soft felt mallet with quickly fading highs, and high values a hard, clicky strike with ringing highs. In drone mode it sets noise density, from sparse crackles to dense bowed hiss.",
    morph: "Decay: low values give a short, damped thunk, and turning it up makes the object ring for many seconds. Higher settings also soften the strike a little.",
    outAux: "OUT is the resonating object, the sum of all the modes. AUX is the raw exciter before the resonator: the filtered mallet click in strike mode, or the stream of noise grains in drone mode.",
    accent: "Higher accent (velocity by default) hits harder and louder, and pushes both brightness and decay up by as much as a quarter of their remaining range. In drone mode it scales the level of the continuous excitation.",
    internals: [
      "Where the object is struck, which sets how loud each partial is. The default, near the edge, keeps all partials evenly present; moving toward 0.5 (the centre) mutes alternating partials for a hollower, more comb-filtered tone.",
      "The overall resonance and ring time that the Decay (Morph) control scales from. Lower values make every setting shorter and duller, and higher values make everything ring longer and sharper.",
      "How quickly the stretching eases off higher up the series, once Material is past the harmonic zone. Lower values keep high partials closer to harmonic, and 1.0 gives a wilder, more metallic spread.",
      "A minimum ring time for the upper partials. Raising it keeps them ringing even at low Brightness for a glassy tail, and lowering it makes the tail pure and dark.",
      "How far, in semitones, the mallet's brightness sweeps across the Timbre knob in strike mode. Larger values give a wider jump from muffled to clicky hits, and smaller values make Timbre's effect on the strike subtler.",
      "The resonance of the mallet's filter in strike mode. Low values give a plain, soft thump, and higher values add a pitched 'tok' to the hit.",
      "The base strength of each mallet hit in strike mode, before accent is added. Raising it makes notes louder and more forceful, and lowering it gives gentler taps that leave more room for accent to shape dynamics.",
      "Which partial (1 to 8) stays locked to the played pitch when Material stretches them. 1 keeps the fundamental in tune, and higher numbers tune a higher partial so the low end drifts.",
      "How many resonant partials are used, from 4 to 24. Fewer modes give a simpler, darker, more hollow tone, and the full 24 give the richest sound.",
      "In drone mode only, how much the sparse noise grains are boosted at low Timbre settings (at full Timbre the boost fades away). Raising it makes the crackly, low-density bowing louder and more present.",
      "How wide a range of decay times the Decay (Morph) knob covers. Larger values make the top of the knob ring much longer than the bottom, and smaller values squeeze the knob into a narrower band of decays.",
      "How fast the sound follows changes to Material (Harmonics). Low values make the partials glide slowly into place, and turning it up toward 1 makes changes immediate."
    ]
  },
  21: {
    algorithm: "Two kicks play at once. OUT is an 808-style circuit: a click strikes a resonant filter ringing at the note's pitch, then overdrive. AUX is a 909-style kick, a sine-like oscillator sweeping down in pitch with a click-plus-noise transient, and in held note mode both become steady tones.",
    harmonics: "On OUT it adds an attack pitch blip, then a falling pitch tail, then harder overdrive across its range. On AUX the lower half deepens the pitch sweep and the upper half lengthens it.",
    timbre: "Sets the brightness of both drums by opening a low-pass filter from close to the fundamental up to fully open. Higher values also let more raw click into OUT and turn up the click-and-noise transient on AUX.",
    morph: "Sets the decay, from a short, tight thump to a long, booming tail on both outputs. On AUX, higher values also make the tone cleaner and less gritty.",
    outAux: "OUT is the analog 808-style resonator kick after overdrive, and AUX is the synthetic 909-style kick with a pitch sweep and click transient. Both run at the same level, so you can blend the two characters.",
    accent: "Accent makes each hit harder: it raises the click that excites the OUT resonator (louder and more saturated) and the starting level of the AUX body and transient. In drone mode it sets the overall level of both tones.",
    internals: [
      "How long the trigger pulse that strikes the OUT resonator lasts. Shorter gives a tight, snappy hit, and longer pushes in more low-end energy for a fatter, rounder thump.",
      "Base strength of the OUT trigger pulse; Accent adds to it. Raising it makes OUT hit louder and drive the overdrive harder, and lowering it gives a softer, cleaner hit.",
      "How long the OUT trigger pulse takes to fade after its main burst. Longer tails keep feeding the resonator for a softer, boomier onset, and shorter ones keep the strike crisp.",
      "How much of the raw click bleeds straight into OUT, skipping the resonator; Timbre scales it further. Zero gives a pure tonal thump, and higher values add an audible beater click at the front.",
      "Length of the pitch-up blip at the start of each OUT hit, heard only when Harmonics is above zero. Longer times make an audible chirp, and shorter ones give a quick punch.",
      "How far OUT's pitch jumps during the attack blip, scaled by the first quarter of Harmonics. Higher values give a sharper, more 'tok'-like punch, and zero removes the blip.",
      "How much OUT's own loudness raises its pitch once Harmonics passes a quarter, so the drum starts sharp and drops. Higher values give a deeper falling 'boing', and zero keeps the pitch steady.",
      "A second push into the OUT resonator when the attack blip ends, in strike mode only. Higher values add a low thump that thickens the body, and zero removes it.",
      "Base ringing strength of the OUT resonator, which Morph multiplies. Higher values ring longer and more tonal, and lower values give a shorter, duller thud (no effect in drone mode).",
      "The minimum overdrive on OUT, which the top half of Harmonics raises toward full drive. At zero OUT stays clean until Harmonics passes halfway, and higher values keep it saturated throughout.",
      "How high the AUX pitch starts before sweeping down, scaled by the lower half of Harmonics. Higher values give a bigger attack zap, and zero gives a flat sine thump (strike mode only).",
      "Decay time of AUX's click-and-noise attack, whose loudness follows Timbre. Short values give a tight tick, and longer ones a noisier, smeared attack (strike mode only)."
    ]
  },
  22: {
    algorithm: "Two snare drums play at once from the same trigger. OUT models the 808 snare: a click rings a bank of tuned shell resonators, mixed with band-passed noise for the wires. AUX models the 909 snare: two waveshaped oscillators with a quick downward pitch sweep for the body, plus filtered noise with a short hold for the wires.",
    harmonics: "Balances shell tone (low) against wire noise (high). On AUX, higher settings also make the noise ring longer and more resonant while the body dies away faster.",
    timbre: `On OUT, it moves the shell from a deep fundamental toward a brighter mode, then adds higher overtones for a more metallic sound. On AUX, it sets how far the body's pitch drops after the hit, from none to a strong "pew".`,
    morph: "Decay length for both drums, letting the shell ring longer and stretching the noise tail. On AUX it also lengthens the body and the noise hold time.",
    outAux: "OUT is the analog 808-style snare (resonant shell plus band-passed noise). AUX is the synthetic 909-style snare (pitch-swept oscillators plus held noise), and blending layers the two.",
    accent: "Higher velocity makes the OUT click pulse stronger, so the shell is hit harder and sounds brighter, and it raises the starting level of the AUX body and noise.",
    internals: [
      "Spreads or squeezes the spacing of the OUT shell's overtones above the fundamental. Below 1 the overtones bunch up toward the root for a rounder, tom-like ring, and above 1 they spread wider and sound more clangy.",
      "Sets the center pitch of the OUT noise band as a multiple of the note frequency. Lower values give a darker, papery hiss, and higher values a brighter, sizzling wire sound.",
      "Sets how far Morph can stretch the OUT noise tail. Raising it makes the wires ring much longer at high Morph settings, and lowering it keeps the noise short across the whole Morph range.",
      "Pitch ratio of the second body oscillator on AUX relative to the first. Near 1 the two blend into one thick tone, and higher values put the second partial further up for a more hollow or bell-like body.",
      "Base resonance of the OUT shell resonators, which Morph raises further. Lower values give a dull, short thud, and higher values ring longer and more pitched.",
      "Resonance of the OUT shell's upper modes relative to the fundamental. Low values make overtones die almost at once, and values toward 1 let them ring as long as the fundamental.",
      "Length of the trigger pulse that strikes the OUT shell. Short pulses give a sharp, bright attack, and longer pulses give a softer, thumpier hit with less high-end excitation.",
      "Base strength of the click that strikes the OUT shell, before velocity adds to it. Raising it makes the shell louder and more overdriven, and lowering it gives a gentler hit.",
      "Gain into the soft saturation on the OUT shell. Below 1 the shell is quieter and clean, and above 1 it is louder, squashed and more distorted.",
      "Maximum size of the AUX body's pitch drop, which Timbre scales. At 0 there is no sweep, and higher values start the body far above the note for a pronounced zap.",
      "How quickly the AUX pitch sweep settles back to the note; the same envelope also adds a short burst of noise at the attack. Short times give a tight click, and longer times give a slow, laser-like drop and a longer noise burst.",
      "How long the AUX noise stays at full level before it starts to decay; Morph adds up to 30 ms more. At 0 the wires fade at once for a tight snap, and longer holds give a bigger, gated-sounding noise burst."
    ]
  },
  23: {
    algorithm: "An 808-style hi-hat built from metallic noise. OUT sums six detuned square oscillators into a clangy cluster, through a resonant band-pass, a slightly distorting VCA and a high-pass. AUX uses ring-modulated square and saw pairs through a plain band-pass, with a decay that rings then gets choked, and random noise can be blended in.",
    harmonics: "Blends from pure metallic oscillator noise (low) toward grainy random noise (high). Turning it up also makes the noise coarser and more lo-fi as it takes over.",
    timbre: "Sweeps the band-pass filter that colours the noise from a low bottom up to bright, sizzling highs, with the high-pass following. On OUT the filter also gets more resonant as you turn it up.",
    morph: "Sets the decay, from a short closed-hat tick at the bottom to a long open-hat wash at the top. Low settings also make the hit slightly louder at the start.",
    outAux: "OUT is the classic 808-style hat of square oscillators through a resonant band-pass. AUX is a brighter, more metallic ring-modulated version with a choked decay, and mixing gives layered hats.",
    accent: "Velocity sets how loud the hit starts: soft notes begin at about 30% level and the hardest notes at full level. On OUT, louder hits also push the VCA into more saturation.",
    internals: [
      "Multiplies the played pitch to set how high the metallic oscillator cluster sits. Raising it gives a higher, thinner, more sizzling ring, and lowering it gives a darker, clangier, more bell-like tone.",
      "Sets how much Morph lengthens the main decay, so it sets the longest possible open-hat tail. Raising it makes high Morph settings ring much longer, and lowering it keeps even the top of Morph fairly short.",
      "The filter frequency when Timbre is fully down, which is the bottom of the Timbre sweep. Raising it makes the whole Timbre range brighter, and lowering it lets low Timbre settings get duller and more thuddy.",
      "Base resonance of the band-pass filter on OUT only; Timbre adds more on top of it. Higher values give a narrower, more whistling, pitched hat, and lower values give a broader, noisier sound.",
      "Scales how far apart OUT's six square oscillators are tuned, with 1 giving the original 808 ratios. Lower values give a more pitched, chorused tone, and higher values a wider, more dissonant clang.",
      "How far the Timbre knob sweeps the filter above Tone Base, in semitones. Larger values give Timbre a wider bright-to-dark range, and smaller values confine it to a narrower band.",
      "Places the final high-pass filter relative to the band-pass filter's frequency. Raising it cuts more low end for a thinner, tighter hat, and lowering it keeps more body.",
      "How fast the random noise blended in by Harmonics is clocked, relative to the played pitch. Higher values give smooth hiss, and lower values give coarse, bit-crushed grit.",
      "AUX only: the level where the decay switches from a ringing tail to a fast cut-off. Raising it chokes the hat sooner, and 0 lets the full tail ring out.",
      "AUX only: how much Morph slows down the fast cut-off stage after the choke point. Higher values let high Morph settings soften the choke into a longer fade, and 0 keeps the cut-off equally abrupt at every Morph setting.",
      "AUX only: scales the three high oscillators in the ring-modulated pairs (originally about 7.5 to 10.5 kHz). Raising it gives brighter, more glassy sidebands, and lowering it gives darker, more gong-like metal.",
      "AUX only: how strongly the played pitch drags the ring-mod frequencies down. Small values keep the metal nearly fixed in pitch, and larger values track the note so low notes sound darker."
    ]
  }
}, Tu = (e) => e >= 2 && e <= 4 || e >= 19, _u = 6, Mu = 7, Ou = 8;
function Qn(e) {
  const t = e[V.engine], a = Ba[t], n = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
  if (a && !a.accent) {
    const i = `${a.short} ignores Accent. It shapes struck engines (drums, modal, string), 6-op FM velocity and the speech word banks.`;
    n.set(V.accent, i), s.set(_u, i);
  }
  const l = e[V.lpgMode] !== 0 ? "The low-pass gate runs only in Vactrol mode." : Tu(t) ? `${(a == null ? void 0 : a.short) ?? "This engine"} makes its own envelope and bypasses the low-pass gate.` : null;
  return l && (n.set(V.lpgColour, l), n.set(V.lpgDecay, l), s.set(Mu, l), s.set(Ou, l)), e[V.voiceMode] === 0 && n.set(V.glide, "Glide applies to Mono and Legato voicing."), { params: n, targets: s };
}
const Cu = {
  [V.coarse]: "Transposes the engine in semitones (±48), on top of the played note and pitch modulation.",
  [V.fine]: "Fine tuning in cents (±100), for detuning instances against each other.",
  [V.level]: "Output level of each voice. Velocity scales it too, through the matrix's Vel → Level route.",
  [V.lpgColour]: "How the low-pass gate closes: at 0 it acts as a filter (darker as it closes), at 100% as a plain VCA (only quieter).",
  [V.lpgDecay]: "How long the low-pass gate's vactrol takes to close after each strike or release: short and plucky to long and ringing.",
  [V.glide]: "Portamento time between notes in Mono and Legato voicing."
};
function Lu(e, t) {
  var c;
  const a = e.kind === "algorithm" ? e.engine : t[V.engine], n = Ba[a], s = Au[a];
  if (e.kind === "algorithm") {
    if (!n || !s) return null;
    const d = (c = s.perEngine) == null ? void 0 : c[a];
    return { title: `${a} · ${n.short}`, text: d ? `${s.algorithm} ${d}` : s.algorithm };
  }
  const { id: l, name: i } = e;
  let o;
  if (l >= Ia) {
    const d = (l - Ia) % 16;
    o = s == null ? void 0 : s.internals[d];
  } else l === V.harmonics ? o = s == null ? void 0 : s.harmonics : l === V.timbre ? o = s == null ? void 0 : s.timbre : l === V.morph ? o = s == null ? void 0 : s.morph : l === V.outAux ? o = s == null ? void 0 : s.outAux : l === V.accent ? o = s == null ? void 0 : s.accent : o = Cu[l];
  if (!o) return null;
  const r = Qn(t).params.get(l);
  return { title: i, text: o, inactive: r };
}
const Pu = {
  class: "info",
  "aria-live": "polite"
}, Hu = {
  key: 0,
  class: "inactive"
}, Eu = {
  key: 1,
  class: "hint"
}, ii = /* @__PURE__ */ it({
  __name: "InfoBox",
  props: {
    scope: {},
    placeholder: {}
  },
  setup(e) {
    const t = e, a = _e(Qe), n = ne(() => {
      const s = a.hover.value;
      if (!s) return null;
      const l = s.kind === "param" && s.id >= Ia;
      return t.scope === "internals" !== l ? null : Lu(s, a.values);
    });
    return (s, l) => (F(), D("div", Pu, [
      n.value ? (F(), D(G, { key: 0 }, [
        A("b", null, W(n.value.title), 1),
        Jn(" " + W(n.value.text) + " ", 1),
        n.value.inactive ? (F(), D("span", Hu, "Inactive here: " + W(n.value.inactive), 1)) : Tt("", !0)
      ], 64)) : (F(), D("span", Eu, W(e.placeholder), 1))
    ]));
  }
}), Fu = {
  key: 0,
  class: "internals"
}, Du = { class: "slots" }, Ru = { class: "slotname" }, Uu = ["value", "aria-label", "onChange"], Iu = ["value"], $u = { class: "igrid" }, Bu = {
  key: 0,
  class: "badge"
}, zu = {
  key: 1,
  class: "lbl"
}, Nu = /* @__PURE__ */ it({
  __name: "InternalsTab",
  setup(e) {
    const t = _e(Qe), a = ne(() => t.values[V.engine]), n = ne(() => ni(a.value)), s = ne(() => {
      const i = /* @__PURE__ */ new Map();
      return Vn.forEach((o, r) => {
        const c = t.values[_a(a.value, r)];
        c >= 0 && !i.has(c) && i.set(c, r);
      }), i;
    });
    function l(i, o) {
      t.set(_a(a.value, i), Number(o.target.value));
    }
    return (i, o) => n.value.length ? (F(), D("div", Fu, [
      A("div", Du, [
        (F(!0), D(G, null, pe(m(Vn), (r, c) => (F(), D("label", {
          key: r,
          class: "slot"
        }, [
          A("span", Ru, W(r), 1),
          A("select", {
            value: m(t).values[m(_a)(a.value, c)],
            "aria-label": `Internal ${r}`,
            onChange: (d) => l(c, d)
          }, [
            o[0] || (o[0] = A("option", { value: -1 }, "—", -1)),
            (F(!0), D(G, null, pe(n.value, (d) => (F(), D("option", {
              key: d.k,
              value: d.k
            }, W(d.name), 9, Iu))), 128))
          ], 40, Uu)
        ]))), 128))
      ]),
      A("div", $u, [
        (F(!0), D(G, null, pe(n.value, (r) => (F(), D("div", {
          key: `${a.value}-${r.k}`,
          class: "icell"
        }, [
          s.value.has(r.k) ? (F(), D("span", Bu, W(m(Vn)[s.value.get(r.k)]), 1)) : Tt("", !0),
          $(ae, {
            id: r.id,
            name: r.name,
            display: m(tu)(r.unit, (r.info.flags & m(ei)) !== 0),
            target: s.value.has(r.k) ? m(qr) + s.value.get(r.k) : void 0
          }, null, 8, ["id", "name", "display", "target"])
        ]))), 128))
      ]),
      $(ii, {
        scope: "internals",
        placeholder: "Hover an internal for what it shapes. Internals are the engine's built-in constants; assign one to a slot A–D to modulate it from the matrix."
      })
    ])) : (F(), D("div", zu, "—"));
  }
}), ju = { class: "mcard" }, qu = { class: "row" }, Xu = ["value", "aria-label"], Ku = ["value"], Wu = ["aria-pressed"], Gu = ["aria-pressed"], Zu = ["viewBox"], Ju = ["y1", "y2"], Yu = ["d"], Qu = { class: "row" }, yn = 340, zt = 64, ed = /* @__PURE__ */ it({
  __name: "LfoCard",
  props: {
    index: {}
  },
  setup(e) {
    const t = e, a = _e(Qe), n = (o) => ti(t.index, o), s = ne(() => a.values[n(fe.sync)] > 0.5), l = (o) => a.set(n(o), a.values[n(o)] > 0.5 ? 0 : 1), i = ne(() => {
      const o = (T) => a.values[n(T)], r = o(fe.shape), c = o(fe.phase), d = o(fe.amount), p = Math.min(0.98, Math.max(0.02, o(fe.skew))), _ = [0.6, -0.4, 0.9, -0.8, 0.1, 0.5, -0.2, -0.7, 0.3], v = [];
      for (let T = 0; T <= 200; T++) {
        const f = T / 200, x = (f * 2 + c) % 1, b = x < p ? 0.5 * x / p : 0.5 + 0.5 * (x - p) / (1 - p);
        let C;
        r === 0 ? C = Math.sin(2 * Math.PI * b) : r === 1 ? C = b < 0.5 ? 4 * b - 1 : 3 - 4 * b : r === 2 ? C = 1 - 2 * b : r === 3 ? C = x < p ? 1 : -1 : C = _[Math.floor((f * 2 + c) * 4) % _.length], v.push(`${T ? "L" : "M"}${(f * yn).toFixed(1)} ${(zt / 2 - C * d * (zt / 2 - 5)).toFixed(1)}`);
      }
      return v.join("");
    });
    return (o, r) => (F(), D("div", ju, [
      A("header", null, [
        A("span", null, "LFO " + W(e.index + 1), 1),
        A("span", qu, [
          A("select", {
            value: m(a).values[n(m(fe).shape)],
            "aria-label": `LFO ${e.index + 1} shape`,
            onChange: r[0] || (r[0] = (c) => m(a).set(n(m(fe).shape), Number(c.target.value)))
          }, [
            (F(!0), D(G, null, pe(m(Xr), (c, d) => (F(), D("option", {
              key: d,
              value: d
            }, W(c), 9, Ku))), 128))
          ], 40, Xu),
          A("button", {
            class: "pill",
            "aria-pressed": s.value,
            onClick: r[1] || (r[1] = (c) => l(m(fe).sync))
          }, "Sync", 8, Wu),
          A("button", {
            class: "pill",
            "aria-pressed": m(a).values[n(m(fe).retrigger)] > 0.5,
            onClick: r[2] || (r[2] = (c) => l(m(fe).retrigger))
          }, "Retrig", 8, Gu)
        ])
      ]),
      (F(), D("svg", {
        class: "plot",
        viewBox: `0 0 ${yn} ${zt}`,
        preserveAspectRatio: "none"
      }, [
        A("line", {
          class: "mid",
          x1: "0",
          x2: yn,
          y1: zt / 2,
          y2: zt / 2
        }, null, 8, Ju),
        A("path", {
          class: "curve",
          d: i.value
        }, null, 8, Yu)
      ], 8, Zu)),
      A("div", Qu, [
        s.value ? (F(), oa(ae, {
          key: 0,
          id: n(m(fe).division),
          name: "Rate",
          display: m(eu)
        }, null, 8, ["id", "display"])) : (F(), oa(ae, {
          key: 1,
          id: n(m(fe).rate),
          name: "Rate",
          curve: "log",
          display: m(Jr)
        }, null, 8, ["id", "display"])),
        $(ae, {
          id: n(m(fe).amount),
          name: "Amount",
          display: m(Xe)
        }, null, 8, ["id", "display"]),
        $(ae, {
          id: n(m(fe).skew),
          name: "Shape",
          display: m(Xe)
        }, null, 8, ["id", "display"]),
        $(ae, {
          id: n(m(fe).phase),
          name: "Phase",
          display: m(Yr)
        }, null, 8, ["id", "display"]),
        $(ae, {
          id: n(m(fe).fadeIn),
          name: "Fade in",
          curve: "pow",
          display: m(ta)
        }, null, 8, ["id", "display"])
      ])
    ]));
  }
}), td = { class: "mx" }, ad = ["colspan"], nd = ["title"], sd = {
  key: 0,
  class: "sub"
}, ld = {
  key: 1,
  class: "sub"
}, id = ["title", "aria-label", "aria-valuenow", "onPointerdown", "onDblclick", "onKeydown"], od = ["aria-label", "onKeydown", "onBlur"], rd = { class: "t" }, ud = { class: "mxfoot" }, dd = /* @__PURE__ */ it({
  __name: "MatrixTab",
  setup(e) {
    const t = _e(Qe), a = ne(() => {
      const f = [];
      for (const x of Ta) {
        const b = f[f.length - 1];
        b && b.name === x.group ? b.span++ : f.push({ name: x.group, span: 1 });
      }
      return f;
    }), n = ne(() => {
      const f = t.values[V.engine], x = ni(f);
      return [0, 1, 2, 3].map((b) => {
        var C;
        return ((C = x.find((z) => z.k === t.values[_a(f, b)])) == null ? void 0 : C.name) ?? "—";
      });
    }), s = ne(() => Qn(t.values).targets), l = (f, x) => Math.round(t.values[kt(f, x)] * 100), i = (f, x, b) => t.set(kt(f, x), Math.round(Math.max(-1, Math.min(1, b)) * 100) / 100), o = /* @__PURE__ */ Ae("");
    function r(f, x, b) {
      if (f.button !== 0 || d.value) return;
      if (f.altKey) {
        i(x, b, 0);
        return;
      }
      const C = t.values[kt(x, b)];
      o.value = `${x}:${b}`, t.beginGesture(), li(f, (z) => i(x, b, C + 2 * z), () => {
        o.value = "", t.endGesture();
      });
    }
    function c(f, x, b) {
      const C = t.values[kt(x, b)], z = f.shiftKey ? 0.01 : 0.05;
      if (f.key === "ArrowUp" || f.key === "ArrowRight") i(x, b, C + z);
      else if (f.key === "ArrowDown" || f.key === "ArrowLeft") i(x, b, C - z);
      else if (f.key === "Delete" || f.key === "Backspace") i(x, b, 0);
      else if (f.key === "Enter") _(x, b);
      else return;
      f.preventDefault();
    }
    const d = /* @__PURE__ */ Ae(""), p = /* @__PURE__ */ Ae("");
    async function _(f, x) {
      var C;
      d.value = `${f}:${x}`, p.value = String(l(f, x)), await Xn();
      const b = (C = T.value) == null ? void 0 : C.querySelector("input.cedit");
      b == null || b.focus(), b == null || b.select();
    }
    function v(f, x) {
      if (d.value !== `${f}:${x}`) return;
      d.value = "";
      const b = Number.parseFloat(p.value.replace(",", "."));
      Number.isFinite(b) && i(f, x, b / 100);
    }
    const T = /* @__PURE__ */ Ae();
    return (f, x) => (F(), D(G, null, [
      A("div", {
        ref_key: "root",
        ref: T,
        class: "mxwrap"
      }, [
        A("table", td, [
          A("thead", null, [
            A("tr", null, [
              x[3] || (x[3] = A("th", null, null, -1)),
              (F(!0), D(G, null, pe(a.value, (b) => (F(), D("th", {
                key: b.name,
                class: "grp",
                colspan: b.span
              }, W(b.name), 9, ad))), 128))
            ]),
            A("tr", null, [
              x[4] || (x[4] = A("th", null, null, -1)),
              (F(!0), D(G, null, pe(m(Ta), (b) => (F(), D("th", {
                key: b.name
              }, W(b.name), 1))), 128))
            ])
          ]),
          A("tbody", null, [
            (F(!0), D(G, null, pe(m(jr), (b, C) => (F(), D("tr", {
              key: b.name,
              class: ht({ off: s.value.has(C) }),
              title: s.value.get(C)
            }, [
              A("th", null, [
                Jn(W(b.name), 1),
                "unit" in b ? (F(), D("span", sd, W(b.unit), 1)) : "slot" in b ? (F(), D("span", ld, W(n.value[b.slot]), 1)) : Tt("", !0)
              ]),
              (F(!0), D(G, null, pe(m(Ta), (z, H) => (F(), D("td", {
                key: z.name
              }, [
                A("div", {
                  class: ht(["cell", [l(C, H) === 0 ? "zero" : "on", { dragging: o.value === `${C}:${H}` }]]),
                  title: `${z.name} → ${b.name}`,
                  tabindex: "0",
                  role: "slider",
                  "aria-label": `${z.name} to ${b.name}`,
                  "aria-valuemin": "-100",
                  "aria-valuemax": "100",
                  "aria-valuenow": l(C, H),
                  onPointerdown: (q) => r(q, C, H),
                  onDblclick: (q) => _(C, H),
                  onKeydown: (q) => c(q, C, H)
                }, [
                  d.value === `${C}:${H}` ? xl((F(), D("input", {
                    key: 0,
                    "onUpdate:modelValue": x[0] || (x[0] = (q) => p.value = q),
                    class: "cedit",
                    "aria-label": `${z.name} to ${b.name} amount`,
                    onKeydown: [
                      Ua(ea((q) => v(C, H), ["prevent", "stop"]), ["enter"]),
                      x[1] || (x[1] = Ua(ea((q) => d.value = "", ["prevent", "stop"]), ["escape"]))
                    ],
                    onBlur: (q) => v(C, H),
                    onPointerdown: x[2] || (x[2] = ea(() => {
                    }, ["stop"]))
                  }, null, 40, od)), [
                    [Ql, p.value]
                  ]) : (F(), D(G, { key: 1 }, [
                    A("span", {
                      class: ht(["f", l(C, H) >= 0 ? "p" : "n"]),
                      style: Xa({ width: `${Math.abs(l(C, H)) / 2}%` })
                    }, null, 6),
                    A("span", rd, W(l(C, H) > 0 ? "+" : "") + W(l(C, H)), 1)
                  ], 64))
                ], 42, id)
              ]))), 128))
            ], 10, nd))), 128))
          ])
        ])
      ], 512),
      A("div", ud, [
        $(ae, {
          id: m(V).modTime,
          name: "Time",
          display: m(Ma)
        }, null, 8, ["id", "display"]),
        $(ae, {
          id: m(V).modAmount,
          name: "Amount",
          display: m(Xe)
        }, null, 8, ["id", "display"])
      ])
    ], 64));
  }
}), hd = { class: "seg" }, cd = ["aria-pressed", "onClick"], xa = /* @__PURE__ */ it({
  __name: "Seg",
  props: {
    id: {},
    options: {}
  },
  setup(e) {
    const t = _e(Qe);
    return (a, n) => (F(), D("span", hd, [
      (F(!0), D(G, null, pe(e.options, ([s, l]) => (F(), D("button", {
        key: s,
        "aria-pressed": m(t).values[e.id] === s,
        onClick: (i) => m(t).set(e.id, s)
      }, W(l), 9, cd))), 128))
    ]));
  }
}), fd = { class: "field" }, md = { class: "lbl" }, pd = { class: "stepper" }, gd = ["disabled", "aria-label"], vd = ["disabled", "aria-label"], Bs = /* @__PURE__ */ it({
  __name: "Stepper",
  props: {
    id: {},
    label: {},
    disabled: { type: Boolean }
  },
  setup(e) {
    const t = _e(Qe);
    return (a, n) => (F(), D("div", fd, [
      A("span", md, W(e.label), 1),
      A("span", pd, [
        A("button", {
          disabled: e.disabled,
          "aria-label": `Decrease ${e.label}`,
          onClick: n[0] || (n[0] = (s) => m(t).set(e.id, m(t).values[e.id] - 1))
        }, "−", 8, gd),
        A("span", null, W(e.disabled ? 1 : m(t).values[e.id]), 1),
        A("button", {
          disabled: e.disabled,
          "aria-label": `Increase ${e.label}`,
          onClick: n[1] || (n[1] = (s) => m(t).set(e.id, m(t).values[e.id] + 1))
        }, "+", 8, vd)
      ])
    ]));
  }
}), zs = { amp: 0, env2: 1, env3: 2, lfo1: 3, lfo2: 4, vel: 5, key: 6, rand: 7, bend: 8, press: 9, slide: 10, modw: 11 }, Ns = { pitch: 0, harmonics: 1, timbre: 2, morph: 3, level: 4, outAux: 5, accent: 6, colour: 7, decay: 8 };
function Me(e, t, a = []) {
  const n = {};
  for (const [s, l] of Object.entries(t)) n[s] = l;
  n[String(kt(Ns.accent, zs.vel))] = 1;
  for (const [s, l, i] of a) n[String(kt(Ns[s], zs[l]))] = i;
  return { format: "plaits-browser", version: 1, name: e, values: n };
}
const xn = (e, t, a, n) => ({
  [qt(0, re.attack)]: e,
  [qt(0, re.decay)]: t,
  [qt(0, re.sustain)]: a,
  [qt(0, re.release)]: n
}), Ot = 2, ka = [
  Me("Init", {}),
  Me(
    "Wood Block",
    { [V.engine]: 20, [V.harmonics]: 0.3, [V.timbre]: 0.7, [V.morph]: 0.35, [V.lpgMode]: Ot },
    [["harmonics", "key", 0.25], ["harmonics", "rand", 0.12], ["timbre", "vel", 0.35], ["timbre", "slide", 0.4], ["morph", "press", 0.45]]
  ),
  Me(
    "Kick",
    { [V.engine]: 21, [V.harmonics]: 0.35, [V.timbre]: 0.4, [V.morph]: 0.45, [V.lpgMode]: Ot, [V.coarse]: -12 },
    [["harmonics", "vel", 0.3]]
  ),
  Me(
    "Snare",
    { [V.engine]: 22, [V.harmonics]: 0.55, [V.timbre]: 0.5, [V.morph]: 0.4, [V.lpgMode]: Ot },
    [["harmonics", "slide", 0.45], ["timbre", "rand", 0.2]]
  ),
  Me(
    "Hat",
    { [V.engine]: 23, [V.harmonics]: 0.7, [V.timbre]: 0.65, [V.morph]: 0.2, [V.lpgMode]: Ot, [V.coarse]: 24 },
    [["morph", "press", 0.6], ["morph", "vel", 0.15], ["timbre", "lfo1", 0.12]]
  ),
  Me(
    "Pluck",
    { [V.engine]: 19, [V.harmonics]: 0.6, [V.timbre]: 0.55, [V.morph]: 0.5, [V.lpgMode]: Ot },
    [["harmonics", "slide", 0.6]]
  ),
  Me(
    "FM Blip",
    {
      [V.engine]: 10,
      [V.harmonics]: 0.62,
      [V.timbre]: 0.4,
      [V.morph]: 0.3,
      [V.lpgColour]: 0.3,
      [V.lpgDecay]: 0.25,
      ...xn(2, 150, 0, 100)
    },
    [["timbre", "env2", 0.7], ["timbre", "vel", 0.25], ["pitch", "env2", 0.5], ["harmonics", "rand", 0.3]]
  ),
  Me(
    "Rain",
    { [V.engine]: 18, [V.harmonics]: 0.5, [V.timbre]: 0.35, [V.morph]: 0.7, [V.lpgColour]: 0.7 },
    [["timbre", "press", 0.7], ["morph", "lfo2", 0.2]]
  ),
  Me(
    "String Pad",
    {
      [V.engine]: 6,
      [V.harmonics]: 0.2,
      [V.timbre]: 0.5,
      [V.morph]: 0.4,
      ...xn(400, 800, 0.8, 1200),
      [ti(0, fe.rate)]: 0.3
    },
    [["morph", "lfo1", 0.2], ["timbre", "press", 0.4]]
  ),
  Me(
    "Talker",
    { [V.engine]: 15, [V.harmonics]: 0.75, ...xn(2, 400, 0, 150) },
    [["morph", "rand", 1], ["timbre", "slide", 0.4]]
  ),
  Me(
    "Mono Bass",
    {
      [V.engine]: 0,
      [V.harmonics]: 0.4,
      [V.timbre]: 0.35,
      [V.morph]: 0.2,
      [V.voiceMode]: 2,
      [V.glide]: 60,
      [V.coarse]: -12,
      [V.lpgMode]: 1
    },
    [["timbre", "env2", 0.4], ["timbre", "vel", 0.2]]
  ),
  Me("DX Bell", { [V.engine]: 2, [V.harmonics]: 0.2, [V.timbre]: 0.5, [V.morph]: 0.5, [V.lpgMode]: Ot })
], Vd = { class: "device" }, bd = { class: "titlebar" }, wd = { class: "lbl" }, yd = {
  key: 0,
  selected: ""
}, xd = ["value", "selected"], kd = {
  class: "voicedots",
  "aria-hidden": "true"
}, Sd = ["disabled", "title"], Ad = ["disabled", "title"], Td = { class: "editor" }, _d = { class: "sec" }, Md = { class: "banks" }, Od = { class: "bl" }, Cd = ["aria-pressed", "title", "onPointerenter", "onPointerleave", "onClick"], Ld = { class: "engname" }, Pd = ["aria-label"], Hd = { class: "row spread" }, Ed = { class: "row spread" }, Fd = { class: "sec" }, Dd = { class: "field" }, Rd = { class: "field" }, Ud = { class: "row" }, Id = { class: "field" }, $d = { class: "row" }, Bd = { class: "row" }, zd = { class: "field" }, Nd = ["value"], jd = { class: "sec" }, qd = {
  class: "tabs",
  role: "tablist"
}, Xd = ["aria-selected", "onClick"], Kd = { class: "tabbody" }, Wd = {
  key: 1,
  class: "modgrid"
}, Gd = /* @__PURE__ */ it({
  __name: "PlaitsEditor",
  setup(e) {
    const t = _e(Qe), a = ne(() => t.values[V.engine]), n = ne(() => Ba[a.value]), s = ne(() => t.values[V.voiceMode] === 0), l = ne(() => s.value ? t.values[V.voices] : 1), i = ne(() => `${s.value ? `${t.values[V.voices]}-voice poly` : t.values[V.voiceMode] === 1 ? "Mono" : "Legato"} · ${n.value.short}`), o = ne(() => Qn(t.values)), r = (T) => o.value.params.has(T), c = (T) => o.value.params.get(T), d = ne(() => ka.some((T) => T.name === t.presetName.value)), p = [["matrix", "Matrix"], ["mod", "Mod Sources"], ["int", "Internals"]];
    function _(T) {
      if (!(T.metaKey || T.ctrlKey) || T.altKey) return;
      const f = T.key.toLowerCase(), x = f === "z" ? T.shiftKey ? "redo" : "undo" : f === "y" && T.ctrlKey && !T.metaKey ? "redo" : null;
      if (!x) return;
      const b = T.target;
      b && (b.tagName === "INPUT" || b.tagName === "TEXTAREA" || b.isContentEditable) || (T.preventDefault(), t.requestHistory(x));
    }
    function v(T) {
      const f = ka[Number(T.target.value)];
      f && t.applyPreset(f);
    }
    return (T, f) => (F(), D("div", {
      class: "scroller",
      onKeydown: _
    }, [
      A("div", Vd, [
        A("div", bd, [
          f[8] || (f[8] = A("span", {
            class: "onoff",
            "aria-hidden": "true"
          }, null, -1)),
          f[9] || (f[9] = A("h1", null, "Plaits", -1)),
          A("span", wd, W(i.value), 1),
          f[10] || (f[10] = A("span", { class: "sp" }, null, -1)),
          A("select", {
            "aria-label": "Patch",
            onChange: v
          }, [
            d.value ? Tt("", !0) : (F(), D("option", yd, W(m(t).presetName.value), 1)),
            (F(!0), D(G, null, pe(m(ka), (x, b) => (F(), D("option", {
              key: x.name,
              value: b,
              selected: x.name === m(t).presetName.value
            }, W(x.name), 9, xd))), 128))
          ], 32),
          A("span", kd, [
            (F(!0), D(G, null, pe(l.value, (x) => (F(), D("i", {
              key: x,
              class: ht({ on: x <= m(t).activity.value })
            }, null, 2))), 128))
          ]),
          f[11] || (f[11] = A("span", { class: "lbl" }, "MIDI", -1)),
          $(xa, {
            id: m(V).midiMode,
            options: [[0, "MPE"], [1, "Standard"]]
          }, null, 8, ["id"]),
          m(t).history.value ? (F(), D(G, { key: 0 }, [
            A("button", {
              class: "pill",
              disabled: !m(t).history.value.canUndo,
              "aria-label": "Undo",
              title: m(t).history.value.undoLabel ? `Undo ${m(t).history.value.undoLabel}` : "Undo",
              onClick: f[0] || (f[0] = (x) => m(t).requestHistory("undo"))
            }, "↶", 8, Sd),
            A("button", {
              class: "pill",
              disabled: !m(t).history.value.canRedo,
              "aria-label": "Redo",
              title: m(t).history.value.redoLabel ? `Redo ${m(t).history.value.redoLabel}` : "Redo",
              onClick: f[1] || (f[1] = (x) => m(t).requestHistory("redo"))
            }, "↷", 8, Ad)
          ], 64)) : Tt("", !0),
          A("button", {
            class: "pill",
            onClick: f[2] || (f[2] = (x) => m(t).applyPreset(m(ka)[0]))
          }, "Init")
        ]),
        A("div", Td, [
          A("section", _d, [
            A("h2", null, [
              f[12] || (f[12] = A("span", null, "Engine", -1)),
              A("span", null, W(a.value) + " / 23", 1)
            ]),
            A("div", Md, [
              (F(!0), D(G, null, pe(m(Su), (x) => (F(), D("div", {
                key: x.label,
                class: "bank"
              }, [
                A("span", Od, W(x.label), 1),
                (F(!0), D(G, null, pe(x.engines, (b) => (F(), D("button", {
                  key: b,
                  class: "eb",
                  "aria-pressed": b === a.value,
                  title: `${b} · ${m(Ba)[b].short}`,
                  onPointerenter: (C) => m(t).setHover({ kind: "algorithm", engine: b }),
                  onPointerleave: (C) => m(t).setHover({ kind: "algorithm", engine: b }, !0),
                  onClick: (C) => m(t).set(m(V).engine, b)
                }, W(b), 41, Cd))), 128))
              ]))), 128))
            ]),
            A("div", Ld, [
              A("b", null, W(n.value.short), 1),
              A("span", {
                class: "infoicon",
                tabindex: "0",
                role: "img",
                "aria-label": `How ${n.value.short} works`,
                onPointerenter: f[3] || (f[3] = (x) => m(t).setHover({ kind: "algorithm", engine: a.value })),
                onPointerleave: f[4] || (f[4] = (x) => m(t).setHover({ kind: "algorithm", engine: a.value }, !0)),
                onFocus: f[5] || (f[5] = (x) => m(t).setHover({ kind: "algorithm", engine: a.value })),
                onBlur: f[6] || (f[6] = (x) => m(t).setHover({ kind: "algorithm", engine: a.value }, !0))
              }, "i", 40, Pd)
            ]),
            A("div", Hd, [
              $(ae, {
                id: m(V).harmonics,
                name: "Harmonics",
                sub: n.value.harmonics,
                size: "big",
                display: m(Xe),
                target: 1
              }, null, 8, ["id", "sub", "display"]),
              $(ae, {
                id: m(V).timbre,
                name: "Timbre",
                sub: n.value.timbre,
                size: "big",
                display: m(Xe),
                target: 2
              }, null, 8, ["id", "sub", "display"]),
              $(ae, {
                id: m(V).morph,
                name: "Morph",
                sub: n.value.morph,
                size: "big",
                display: m(Xe),
                target: 3
              }, null, 8, ["id", "sub", "display"])
            ]),
            A("div", Ed, [
              $(ae, {
                id: m(V).coarse,
                name: "Coarse",
                display: m(Wr),
                target: 0,
                "ring-scale": 0.5
              }, null, 8, ["id", "display"]),
              $(ae, {
                id: m(V).fine,
                name: "Fine",
                display: m(Gr)
              }, null, 8, ["id", "display"]),
              $(ae, {
                id: m(V).outAux,
                name: "Out ⇄ Aux",
                display: m(Qr),
                target: 5,
                "ring-scale": 0.5
              }, null, 8, ["id", "display"]),
              $(ae, {
                id: m(V).level,
                name: "Level",
                display: m(Zr),
                target: 4
              }, null, 8, ["id", "display"])
            ]),
            $(ii, {
              scope: "main",
              placeholder: `Hover a knob for what it does on ${n.value.short}, or the i for how the engine works.`
            }, null, 8, ["placeholder"])
          ]),
          A("section", Fd, [
            f[17] || (f[17] = A("h2", null, "Voice", -1)),
            A("div", Dd, [
              f[13] || (f[13] = A("span", { class: "lbl" }, "Note behaviour", -1)),
              $(xa, {
                id: m(V).noteMode,
                options: [[0, "Strike"], [1, "Drone"]]
              }, null, 8, ["id"])
            ]),
            A("div", Rd, [
              f[14] || (f[14] = A("span", { class: "lbl" }, "Low-pass gate", -1)),
              $(xa, {
                id: m(V).lpgMode,
                options: [[0, "Vactrol"], [1, "Clean VCA"], [2, "Off"]]
              }, null, 8, ["id"])
            ]),
            A("div", Ud, [
              $(ae, {
                id: m(V).lpgColour,
                name: "Colour",
                sub: "VCF → VCA",
                display: m(Xe),
                target: 7,
                disabled: r(m(V).lpgColour),
                "disabled-title": c(m(V).lpgColour)
              }, null, 8, ["id", "display", "disabled", "disabled-title"]),
              $(ae, {
                id: m(V).lpgDecay,
                name: "Decay",
                sub: "LPG tail",
                display: m(Xe),
                target: 8,
                disabled: r(m(V).lpgDecay),
                "disabled-title": c(m(V).lpgDecay)
              }, null, 8, ["id", "display", "disabled", "disabled-title"]),
              $(ae, {
                id: m(V).accent,
                name: "Accent",
                sub: "base",
                display: m(Xe),
                target: 6,
                disabled: r(m(V).accent),
                "disabled-title": c(m(V).accent)
              }, null, 8, ["id", "display", "disabled", "disabled-title"])
            ]),
            A("div", Id, [
              f[15] || (f[15] = A("span", { class: "lbl" }, "Voicing", -1)),
              $(xa, {
                id: m(V).voiceMode,
                options: [[0, "Poly"], [1, "Mono"], [2, "Legato"]]
              }, null, 8, ["id"])
            ]),
            A("div", $d, [
              $(Bs, {
                id: m(V).voices,
                label: "Voices",
                disabled: !s.value
              }, null, 8, ["id", "disabled"]),
              $(ae, {
                id: m(V).glide,
                name: "Glide",
                curve: "pow",
                display: m(ta),
                disabled: r(m(V).glide),
                "disabled-title": c(m(V).glide)
              }, null, 8, ["id", "display", "disabled", "disabled-title"])
            ]),
            A("div", Bd, [
              $(Bs, {
                id: m(V).bendRange,
                label: "Bend range"
              }, null, 8, ["id"]),
              A("div", zd, [
                f[16] || (f[16] = A("span", { class: "lbl" }, "Tempo", -1)),
                A("input", {
                  class: "num",
                  type: "number",
                  min: "20",
                  max: "300",
                  step: "1",
                  value: m(t).values[m(V).tempo],
                  "aria-label": "Tempo",
                  onChange: f[7] || (f[7] = (x) => m(t).set(m(V).tempo, Number(x.target.value)))
                }, null, 40, Nd)
              ])
            ])
          ]),
          A("section", jd, [
            A("div", qd, [
              (F(), D(G, null, pe(p, ([x, b]) => A("button", {
                key: x,
                role: "tab",
                "aria-selected": m(t).tab.value === x,
                onClick: (C) => m(t).tab.value = x
              }, W(b), 9, Xd)), 64))
            ]),
            A("div", Kd, [
              m(t).tab.value === "matrix" ? (F(), oa(dd, { key: 0 })) : m(t).tab.value === "mod" ? (F(), D("div", Wd, [
                (F(), D(G, null, pe(["Amp", "Env 2", "Env 3"], (x, b) => $(ku, {
                  key: x,
                  index: b,
                  name: x
                }, null, 8, ["index", "name"])), 64)),
                (F(), D(G, null, pe([0, 1], (x) => $(ed, {
                  key: x,
                  index: x
                }, null, 8, ["index"])), 64))
              ])) : (F(), oa(Nu, { key: 2 }))
            ])
          ])
        ])
      ])
    ], 32));
  }
});
class js extends HTMLElement {
  constructor() {
    super();
    an(this, "app");
    an(this, "store", nu({
      parameters: (a, n) => this.dispatchEvent(new CustomEvent("parameters-change", {
        detail: { changes: a, gesture: n },
        bubbles: !0,
        composed: !0
      })),
      history: (a) => this.dispatchEvent(new CustomEvent("history-request", {
        detail: { action: a },
        bubbles: !0,
        composed: !0
      })),
      preset: (a) => this.dispatchEvent(new CustomEvent("preset-change", {
        detail: { state: a, values: this.store.getParameterValues() },
        bubbles: !0,
        composed: !0
      }))
    }));
    this.attachShadow({ mode: "open" });
  }
  connectedCallback() {
    if (this.app) return;
    const a = document.createElement("style");
    a.textContent = $r;
    const n = document.createElement("div");
    this.shadowRoot.replaceChildren(a, n);
    const s = this.store;
    this.app = Rr({ render: () => or(Gd) }), this.app.provide(Qe, s), this.app.mount(n);
  }
  disconnectedCallback() {
    queueMicrotask(() => {
      var a;
      this.isConnected || ((a = this.app) == null || a.unmount(), this.app = void 0);
    });
  }
  getState() {
    return this.store.getState();
  }
  getParameterValues() {
    return this.store.getParameterValues();
  }
  /** Silent hydration. Accepts a PlaitsState, a value map, or JSON text. Throws on bad input without mutating. */
  loadState(a) {
    this.store.loadState(a);
  }
  /** Silent value updates; unknown ids and non-finite values are ignored. */
  setParameters(a) {
    this.store.setParameters(a);
  }
  /** A host history's availability: shows undo/redo buttons in the title bar; null hides them. */
  set historyState(a) {
    this.store.history.value = a ? { ...a } : null;
  }
  get historyState() {
    return this.store.history.value;
  }
  /** Number of sounding voices, shown in the title bar. */
  set voiceActivity(a) {
    this.store.activity.value = a;
  }
  get voiceActivity() {
    return this.store.activity.value;
  }
}
function Yd() {
  const e = customElements.get("plaits-editor");
  return e || (customElements.define("plaits-editor", js), js);
}
export {
  js as PlaitsEditorElement,
  Yd as registerPlaitsEditor
};
