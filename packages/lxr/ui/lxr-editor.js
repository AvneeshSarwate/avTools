var Dn = Object.defineProperty;
var Wn = (e, t, s) => t in e ? Dn(e, t, { enumerable: !0, configurable: !0, writable: !0, value: s }) : e[t] = s;
var Ms = (e, t, s) => Wn(e, typeof t != "symbol" ? t + "" : t, s);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function m1(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const s of e.split(",")) t[s] = 1;
  return (s) => s in t;
}
const G = {}, Ht = [], We = () => {
}, yi = () => !1, gs = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), vs = (e) => e.startsWith("onUpdate:"), ae = Object.assign, H1 = (e, t) => {
  const s = e.indexOf(t);
  s > -1 && e.splice(s, 1);
}, qn = Object.prototype.hasOwnProperty, E = (e, t) => qn.call(e, t), S = Array.isArray, tt = (e) => bt(e) === "[object Map]", cs = (e) => bt(e) === "[object Set]", A1 = (e) => bt(e) === "[object Date]", A = (e) => typeof e == "function", ie = (e) => typeof e == "string", qe = (e) => typeof e == "symbol", K = (e) => e !== null && typeof e == "object", bi = (e) => (K(e) || A(e)) && A(e.then) && A(e.catch), _i = Object.prototype.toString, bt = (e) => _i.call(e), En = (e) => bt(e).slice(8, -1), wi = (e) => bt(e) === "[object Object]", z1 = (e) => ie(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Ot = /* @__PURE__ */ m1(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Vn = 1e4, xs = (e) => {
  let t = /* @__PURE__ */ Object.create(null), s = 0;
  return ((i) => {
    const n = t[i];
    return n !== void 0 ? n : (++s > Vn && (t = /* @__PURE__ */ Object.create(null), s = 1), t[i] = e(i));
  });
}, Nn = /-\w/g, Qe = /* @__PURE__ */ xs((e) => e.replace(Nn, (t) => t.slice(1).toUpperCase())), In = /\B([A-Z])/g, ot = /* @__PURE__ */ xs(
  (e) => e.replace(In, "-$1").toLowerCase()
), Qi = /* @__PURE__ */ xs((e) => e.charAt(0).toUpperCase() + e.slice(1)), Ps = /* @__PURE__ */ xs((e) => e ? `on${Qi(e)}` : ""), De = (e, t) => !Object.is(e, t), ls = (e, ...t) => {
  for (let s = 0; s < e.length; s++)
    e[s](...t);
}, Li = (e, t, s, i = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: i,
    value: s
  });
}, u1 = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let T1;
const ys = () => T1 || (T1 = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Ut(e) {
  if (S(e)) {
    const t = {};
    for (let s = 0; s < e.length; s++) {
      const i = e[s], n = ie(i) ? Un(i) : Ut(i);
      if (n)
        for (const o in n)
          t[o] = n[o];
    }
    return t;
  } else if (ie(e) || K(e))
    return e;
}
const $n = /;(?![^(]*\))/g, Kn = /:([^]+)/, jn = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Un(e) {
  const t = {};
  return e.replace(jn, (s) => s.startsWith("/*") ? "" : s).split($n).forEach((s) => {
    if (s) {
      const i = s.split(Kn);
      i.length > 1 && (t[i[0].trim()] = i[1].trim());
    }
  }), t;
}
function Gt(e) {
  let t = "";
  if (ie(e))
    t = e;
  else if (S(e))
    for (let s = 0; s < e.length; s++) {
      const i = Gt(e[s]);
      i && (t += i + " ");
    }
  else if (K(e))
    for (const s in e)
      e[s] && (t += s + " ");
  return t.trim();
}
const Gn = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Jn = /* @__PURE__ */ m1(Gn);
function Ri(e) {
  return !!e || e === "";
}
function Xn(e, t, s) {
  if (e.length !== t.length) return !1;
  let i = !0;
  for (let n = 0; i && n < e.length; n++)
    i = bs(e[n], t[n], s);
  return i;
}
function C1(e, t, s) {
  if (e.size !== t.size) return !1;
  const i = Array.from(t), n = new Uint8Array(i.length);
  for (const o of e) {
    let a = -1;
    for (let r = 0; r < i.length; r++)
      if (!n[r] && bs(o, i[r], s)) {
        a = r;
        break;
      }
    if (a < 0) return !1;
    n[a] = 1;
  }
  return !0;
}
function Yn(e, t, s) {
  let i = tt(e), n = tt(t);
  if (i || n || (i = cs(e), n = cs(t), i || n))
    return i && n ? C1(e, t, s) : !1;
  const o = Object.keys(e).length, a = Object.keys(t).length;
  if (o !== a)
    return !1;
  for (const r in e) {
    const l = E(e, r), H = E(t, r);
    if (l && !H || !l && H || !bs(e[r], t[r], s))
      return !1;
  }
  return W1(e) === W1(t);
}
function D1(e, t, s, i) {
  s || (s = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [n, o] = s;
  if (n.has(e) || o.has(t))
    return n.get(e) === t && o.get(t) === e;
  n.set(e, t), o.set(t, e);
  const a = i(e, t, s);
  return n.delete(e), o.delete(t), a;
}
function bs(e, t, s) {
  if (e === t) return !0;
  let i = A1(e), n = A1(t);
  return i || n ? i && n ? e.getTime() === t.getTime() : !1 : (i = qe(e), n = qe(t), i || n ? e === t : (i = S(e), n = S(t), i || n ? i && n ? D1(e, t, s, Xn) : !1 : (i = K(e), n = K(t), i || n ? !i || !n ? !1 : D1(e, t, s, Yn) : String(e) === String(t))));
}
function W1(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? bt(e) : String(e);
}
const Fi = (e) => !!(e && e.__v_isRef === !0), re = (e) => ie(e) ? e : e == null ? "" : S(e) || K(e) && (e.toString === _i || !A(e.toString)) ? Fi(e) ? re(e.value) : JSON.stringify(e, Si, 2) : String(e), Si = (e, t) => Fi(t) ? Si(e, t.value) : tt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (s, [i, n], o) => (s[As(i, o) + " =>"] = n, s),
    {}
  )
} : cs(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((s) => As(s))
} : qe(t) ? As(t) : K(t) && !S(t) && !wi(t) ? String(t) : t, As = (e, t = "") => {
  var s;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    qe(e) ? `Symbol(${(s = e.description) != null ? s : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let de;
class Zn {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && de && (de.active ? (this.parent = de, this.index = (de.scopes || (de.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let t, s;
      if (this.scopes) {
        const i = this.scopes.slice();
        for (t = 0, s = i.length; t < s; t++)
          i[t].pause();
      }
      for (t = 0, s = this.effects.length; t < s; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, s;
      if (this.scopes) {
        const n = this.scopes.slice();
        for (t = 0, s = n.length; t < s; t++)
          n[t].resume();
      }
      const i = this.effects.slice();
      for (t = 0, s = i.length; t < s; t++)
        i[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const s = de;
      try {
        return de = this, t();
      } finally {
        de = s;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = de, de = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (de === this)
        de = this.prevScope;
      else {
        let t = de;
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
      let s, i;
      for (s = 0, i = this.effects.length; s < i; s++)
        this.effects[s].stop();
      for (this.effects.length = 0, s = 0, i = this.cleanups.length; s < i; s++)
        this.cleanups[s]();
      if (this.cleanups.length = 0, this.scopes) {
        const n = this.scopes.slice();
        for (s = 0, i = n.length; s < i; s++)
          n[s].stop(!0);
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
function e0() {
  return de;
}
let X;
const Ts = /* @__PURE__ */ new WeakSet();
class Oi {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, de && (de.active ? de.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Ts.has(this) && (Ts.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Pi(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, q1(this), Ai(this);
    const t = X, s = Le;
    X = this, Le = !0;
    try {
      return this.fn();
    } finally {
      Ti(this), X = t, Le = s, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        p1(t);
      this.deps = this.depsTail = void 0, q1(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Ts.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Ys(this) && this.run();
  }
  get dirty() {
    return Ys(this);
  }
}
let Mi = 0, Mt, Pt;
function Pi(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Pt, Pt = e;
    return;
  }
  e.next = Mt, Mt = e;
}
function f1() {
  Mi++;
}
function h1() {
  if (--Mi > 0)
    return;
  if (Pt) {
    let t = Pt;
    for (Pt = void 0; t; ) {
      const s = t.next;
      t.next = void 0, t.flags &= -9, t = s;
    }
  }
  let e;
  for (; Mt; ) {
    let t = Mt;
    for (Mt = void 0; t; ) {
      const s = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (i) {
          e || (e = i);
        }
      t = s;
    }
  }
  if (e) throw e;
}
function Ai(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Ti(e) {
  let t, s = e.depsTail, i = s;
  for (; i; ) {
    const n = i.prevDep;
    i.version === -1 ? (i === s && (s = n), p1(i), t0(i)) : t = i, i.dep.activeLink = i.prevActiveLink, i.prevActiveLink = void 0, i = n;
  }
  e.deps = t, e.depsTail = s;
}
function Ys(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Ci(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Ci(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === qt) || (e.globalVersion = qt, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Ys(e))))
    return;
  e.flags |= 2;
  const t = e.dep, s = X, i = Le;
  X = e, Le = !0;
  try {
    Ai(e);
    const n = e.fn(e._value);
    (t.version === 0 || De(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
  } catch (n) {
    throw t.version++, n;
  } finally {
    X = s, Le = i, Ti(e), e.flags &= -3;
  }
}
function p1(e, t = !1) {
  const { dep: s, prevSub: i, nextSub: n } = e;
  if (i && (i.nextSub = n, e.prevSub = void 0), n && (n.prevSub = i, e.nextSub = void 0), s.subs === e && (s.subs = i, !i && s.computed)) {
    s.computed.flags &= -5;
    for (let o = s.computed.deps; o; o = o.nextDep)
      p1(o, !0);
  }
  !t && !--s.sc && s.map && s.map.delete(s.key);
}
function t0(e) {
  const { prevDep: t, nextDep: s } = e;
  t && (t.nextDep = s, e.prevDep = void 0), s && (s.prevDep = t, e.nextDep = void 0);
}
let Le = !0;
const Di = [];
function Ee() {
  Di.push(Le), Le = !1;
}
function Ve() {
  const e = Di.pop();
  Le = e === void 0 ? !0 : e;
}
function q1(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const s = X;
    X = void 0;
    try {
      t();
    } finally {
      X = s;
    }
  }
}
let qt = 0;
class s0 {
  constructor(t, s) {
    this.sub = t, this.dep = s, this.version = s.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class k1 {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!X || !Le || X === this.computed)
      return;
    let s = this.activeLink;
    if (s === void 0 || s.sub !== X)
      s = this.activeLink = new s0(X, this), X.deps ? (s.prevDep = X.depsTail, X.depsTail.nextDep = s, X.depsTail = s) : X.deps = X.depsTail = s, Wi(s);
    else if (s.version === -1 && (s.version = this.version, s.nextDep)) {
      const i = s.nextDep;
      i.prevDep = s.prevDep, s.prevDep && (s.prevDep.nextDep = i), s.prevDep = X.depsTail, s.nextDep = void 0, X.depsTail.nextDep = s, X.depsTail = s, X.deps === s && (X.deps = i);
    }
    return s;
  }
  trigger(t) {
    this.version++, qt++, this.notify(t);
  }
  notify(t) {
    f1();
    try {
      for (let s = this.subs; s; s = s.prevSub)
        s.sub.notify() && s.sub.dep.notify();
    } finally {
      h1();
    }
  }
}
function Wi(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let i = t.deps; i; i = i.nextDep)
        Wi(i);
    }
    const s = e.dep.subs;
    s !== e && (e.prevSub = s, s && (s.nextSub = e)), e.dep.subs = e;
  }
}
const Zs = /* @__PURE__ */ new WeakMap(), zt = /* @__PURE__ */ Symbol(
  ""
), e1 = /* @__PURE__ */ Symbol(
  ""
), Et = /* @__PURE__ */ Symbol(
  ""
);
function ce(e, t, s) {
  if (Le && X) {
    let i = Zs.get(e);
    i || Zs.set(e, i = /* @__PURE__ */ new Map());
    let n = i.get(s);
    n || (i.set(s, n = new k1()), n.map = i, n.key = s), n.track();
  }
}
function Ge(e, t, s, i, n, o) {
  const a = Zs.get(e);
  if (!a) {
    qt++;
    return;
  }
  const r = (l) => {
    l && l.trigger();
  };
  if (f1(), t === "clear")
    a.forEach(r);
  else {
    const l = S(e), H = l && z1(s);
    if (l && s === "length") {
      const c = Number(i);
      a.forEach((z, u) => {
        (u === "length" || u === Et || !qe(u) && u >= c) && r(z);
      });
    } else
      switch ((s !== void 0 || a.has(void 0)) && r(a.get(s)), H && r(a.get(Et)), t) {
        case "add":
          l ? H && r(a.get("length")) : (r(a.get(zt)), tt(e) && r(a.get(e1)));
          break;
        case "delete":
          l || (r(a.get(zt)), tt(e) && r(a.get(e1)));
          break;
        case "set":
          tt(e) && r(a.get(zt));
          break;
      }
  }
  h1();
}
function kt(e) {
  const t = /* @__PURE__ */ $(e);
  return t === e || (ce(t, "iterate", Et), /* @__PURE__ */ xe(e)) ? t : /* @__PURE__ */ Ne(e) ? /* @__PURE__ */ st(e) ? t.map((s) => nt(ye(s))) : t.map(nt) : t.map(ye);
}
function _s(e) {
  return ce(e = /* @__PURE__ */ $(e), "iterate", Et), e;
}
function Ae(e, t) {
  return /* @__PURE__ */ Ne(e) ? nt(/* @__PURE__ */ st(e) ? ye(t) : t) : ye(t);
}
const i0 = {
  __proto__: null,
  [Symbol.iterator]() {
    return Cs(this, Symbol.iterator, (e) => Ae(this, e));
  },
  concat(...e) {
    return kt(this).concat(
      ...e.map((t) => S(t) ? kt(t) : t)
    );
  },
  entries() {
    return Cs(this, "entries", (e) => (e[1] = Ae(this, e[1]), e));
  },
  every(e, t) {
    return Ke(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return Ke(
      this,
      "filter",
      e,
      t,
      (s) => s.map((i) => Ae(this, i)),
      arguments
    );
  },
  find(e, t) {
    return Ke(
      this,
      "find",
      e,
      t,
      (s) => Ae(this, s),
      arguments
    );
  },
  findIndex(e, t) {
    return Ke(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return Ke(
      this,
      "findLast",
      e,
      t,
      (s) => Ae(this, s),
      arguments
    );
  },
  findLastIndex(e, t) {
    return Ke(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return Ke(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Ds(this, "includes", e);
  },
  indexOf(...e) {
    return Ds(this, "indexOf", e);
  },
  join(e) {
    return kt(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Ds(this, "lastIndexOf", e);
  },
  map(e, t) {
    return Ke(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Lt(this, "pop");
  },
  push(...e) {
    return Lt(this, "push", e);
  },
  reduce(e, ...t) {
    return V1(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return V1(this, "reduceRight", e, t);
  },
  shift() {
    return Lt(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return Ke(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Lt(this, "splice", e);
  },
  toReversed() {
    return kt(this).toReversed();
  },
  toSorted(e) {
    return kt(this).toSorted(e);
  },
  toSpliced(...e) {
    return kt(this).toSpliced(...e);
  },
  unshift(...e) {
    return Lt(this, "unshift", e);
  },
  values() {
    return Cs(this, "values", (e) => Ae(this, e));
  }
};
function Cs(e, t, s) {
  const i = _s(e), n = i[t], o = n.call(i);
  if (i !== e && !/* @__PURE__ */ xe(e)) {
    if (o[Symbol.toStringTag] === "Array Iterator") {
      const a = Object.create(Object.getPrototypeOf(o));
      return a.next = () => E1(o.next(), s), n !== qi[t] && Object.defineProperties(a, {
        return: {
          get() {
            const r = o.return;
            return typeof r == "function" ? r.bind(o) : r;
          }
        },
        throw: {
          get() {
            const r = o.throw;
            return typeof r == "function" ? r.bind(o) : r;
          }
        }
      }), a;
    }
    o._next = o.next, o.next = () => E1(o._next(), s);
  }
  return o;
}
function E1(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const qi = Array.prototype;
function Ke(e, t, s, i, n, o) {
  const a = _s(e), r = a !== e && !/* @__PURE__ */ xe(e), l = a[t];
  if (l !== qi[t]) {
    const z = l.apply(e, o);
    return r ? ye(z) : z;
  }
  let H = s;
  a !== e && (r ? H = function(z, u) {
    return s.call(this, Ae(e, z), u, e);
  } : s.length > 2 && (H = function(z, u) {
    return s.call(this, z, u, e);
  }));
  const c = l.call(a, H, i);
  return r && n ? n(c) : c;
}
function V1(e, t, s, i) {
  const n = _s(e), o = n !== e && !/* @__PURE__ */ xe(e);
  let a = s, r = !1;
  n !== e && (o ? (r = i.length === 0, a = function(H, c, z) {
    return r && (r = !1, H = Ae(e, H)), s.call(this, H, Ae(e, c), z, e);
  }) : s.length > 3 && (a = function(H, c, z) {
    return s.call(this, H, c, z, e);
  }));
  const l = n[t](a, ...i);
  return r ? Ae(e, l) : l;
}
function Ds(e, t, s) {
  const i = /* @__PURE__ */ $(e);
  ce(i, "iterate", Et);
  const n = i[t](...s);
  return (n === -1 || n === !1) && /* @__PURE__ */ v1(s[0]) ? (s[0] = /* @__PURE__ */ $(s[0]), i[t](...s)) : n;
}
function Lt(e, t, s = []) {
  Ee(), f1();
  const i = (/* @__PURE__ */ $(e))[t].apply(e, s);
  return h1(), Ve(), i;
}
const n0 = /* @__PURE__ */ m1("__proto__,__v_isRef,__isVue"), Ei = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(qe)
);
function o0(e) {
  qe(e) || (e = String(e));
  const t = /* @__PURE__ */ $(this);
  return ce(t, "has", e), t.hasOwnProperty(e);
}
class Vi {
  constructor(t = !1, s = !1) {
    this._isReadonly = t, this._isShallow = s;
  }
  get(t, s, i) {
    if (s === "__v_skip") return t.__v_skip;
    const n = this._isReadonly, o = this._isShallow;
    if (s === "__v_isReactive")
      return !n;
    if (s === "__v_isReadonly")
      return n;
    if (s === "__v_isShallow")
      return o;
    if (s === "__v_raw")
      return i === (n ? o ? f0 : Ki : o ? $i : Ii).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(i) ? t : void 0;
    const a = S(t);
    if (!n) {
      let l;
      if (a && (l = i0[s]))
        return l;
      if (s === "hasOwnProperty")
        return o0;
    }
    const r = Reflect.get(
      t,
      s,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ He(t) ? t : i
    );
    if ((qe(s) ? Ei.has(s) : n0(s)) || (n || ce(t, "get", s), o))
      return r;
    if (/* @__PURE__ */ He(r)) {
      const l = a && z1(s) ? r : r.value;
      return n && K(l) ? /* @__PURE__ */ s1(l) : l;
    }
    return K(r) ? n ? /* @__PURE__ */ s1(r) : /* @__PURE__ */ ws(r) : r;
  }
}
class Ni extends Vi {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, s, i, n) {
    let o = t[s];
    const a = S(t) && z1(s);
    if (!this._isShallow) {
      const H = /* @__PURE__ */ Ne(o);
      if (!/* @__PURE__ */ xe(i) && !/* @__PURE__ */ Ne(i) && (o = /* @__PURE__ */ $(o), i = /* @__PURE__ */ $(i)), !a && /* @__PURE__ */ He(o) && !/* @__PURE__ */ He(i))
        return H || (o.value = i), !0;
    }
    const r = a ? Number(s) < t.length : E(t, s), l = Reflect.set(
      t,
      s,
      i,
      /* @__PURE__ */ He(t) ? t : n
    );
    return t === /* @__PURE__ */ $(n) && l && (r ? De(i, o) && Ge(t, "set", s, i) : Ge(t, "add", s, i)), l;
  }
  deleteProperty(t, s) {
    const i = E(t, s);
    t[s];
    const n = Reflect.deleteProperty(t, s);
    return n && i && Ge(t, "delete", s, void 0), n;
  }
  has(t, s) {
    const i = Reflect.has(t, s);
    return (!qe(s) || !Ei.has(s)) && ce(t, "has", s), i;
  }
  ownKeys(t) {
    return ce(
      t,
      "iterate",
      S(t) ? "length" : zt
    ), Reflect.ownKeys(t);
  }
}
class a0 extends Vi {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, s) {
    return !0;
  }
  deleteProperty(t, s) {
    return !0;
  }
}
const r0 = /* @__PURE__ */ new Ni(), l0 = /* @__PURE__ */ new a0(), d0 = /* @__PURE__ */ new Ni(!0);
const t1 = (e) => e, ss = (e) => Reflect.getPrototypeOf(e);
function c0(e, t, s) {
  return function(...i) {
    const n = this.__v_raw, o = /* @__PURE__ */ $(n), a = tt(o), r = e === "entries" || e === Symbol.iterator && a, l = e === "keys" && a, H = n[e](...i), c = s ? t1 : t ? nt : ye;
    return !t && ce(
      o,
      "iterate",
      l ? e1 : zt
    ), ae(
      // inheriting all iterator properties
      Object.create(H),
      {
        // iterator protocol
        next() {
          const { value: z, done: u } = H.next();
          return u ? { value: z, done: u } : {
            value: r ? [c(z[0]), c(z[1])] : c(z),
            done: u
          };
        }
      }
    );
  };
}
function is(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function m0(e, t) {
  const s = {
    get(n) {
      const o = this.__v_raw, a = /* @__PURE__ */ $(o), r = /* @__PURE__ */ $(n);
      e || (De(n, r) && ce(a, "get", n), ce(a, "get", r));
      const { has: l } = ss(a), H = t ? t1 : e ? nt : ye;
      if (l.call(a, n))
        return H(o.get(n));
      if (l.call(a, r))
        return H(o.get(r));
      o !== a && o.get(n);
    },
    get size() {
      const n = this.__v_raw;
      return !e && ce(/* @__PURE__ */ $(n), "iterate", zt), n.size;
    },
    has(n) {
      const o = this.__v_raw, a = /* @__PURE__ */ $(o), r = /* @__PURE__ */ $(n);
      return e || (De(n, r) && ce(a, "has", n), ce(a, "has", r)), n === r ? o.has(n) : o.has(n) || o.has(r);
    },
    forEach(n, o) {
      const a = this, r = a.__v_raw, l = /* @__PURE__ */ $(r), H = t ? t1 : e ? nt : ye;
      return !e && ce(l, "iterate", zt), r.forEach((c, z) => n.call(o, H(c), H(z), a));
    }
  };
  return ae(
    s,
    e ? {
      add: is("add"),
      set: is("set"),
      delete: is("delete"),
      clear: is("clear")
    } : {
      add(n) {
        const o = /* @__PURE__ */ $(this), a = ss(o), r = /* @__PURE__ */ $(n), l = !t && !/* @__PURE__ */ xe(n) && !/* @__PURE__ */ Ne(n) ? r : n;
        return a.has.call(o, l) || De(n, l) && a.has.call(o, n) || De(r, l) && a.has.call(o, r) || (o.add(l), Ge(o, "add", l, l)), this;
      },
      set(n, o) {
        !t && !/* @__PURE__ */ xe(o) && !/* @__PURE__ */ Ne(o) && (o = /* @__PURE__ */ $(o));
        const a = /* @__PURE__ */ $(this), { has: r, get: l } = ss(a);
        let H = r.call(a, n);
        H || (n = /* @__PURE__ */ $(n), H = r.call(a, n));
        const c = l.call(a, n);
        return a.set(n, o), H ? De(o, c) && Ge(a, "set", n, o) : Ge(a, "add", n, o), this;
      },
      delete(n) {
        const o = /* @__PURE__ */ $(this), { has: a, get: r } = ss(o);
        let l = a.call(o, n);
        l || (n = /* @__PURE__ */ $(n), l = a.call(o, n)), r && r.call(o, n);
        const H = o.delete(n);
        return l && Ge(o, "delete", n, void 0), H;
      },
      clear() {
        const n = /* @__PURE__ */ $(this), o = n.size !== 0, a = n.clear();
        return o && Ge(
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
    s[n] = c0(n, e, t);
  }), s;
}
function B1(e, t) {
  const s = m0(e, t);
  return (i, n, o) => n === "__v_isReactive" ? !e : n === "__v_isReadonly" ? e : n === "__v_isShallow" ? t : n === "__v_raw" ? i : Reflect.get(
    E(s, n) && n in i ? s : i,
    n,
    o
  );
}
const H0 = {
  get: /* @__PURE__ */ B1(!1, !1)
}, z0 = {
  get: /* @__PURE__ */ B1(!1, !0)
}, u0 = {
  get: /* @__PURE__ */ B1(!0, !1)
};
const Ii = /* @__PURE__ */ new WeakMap(), $i = /* @__PURE__ */ new WeakMap(), Ki = /* @__PURE__ */ new WeakMap(), f0 = /* @__PURE__ */ new WeakMap();
function h0(e) {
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
function ws(e) {
  return /* @__PURE__ */ Ne(e) ? e : g1(
    e,
    !1,
    r0,
    H0,
    Ii
  );
}
// @__NO_SIDE_EFFECTS__
function p0(e) {
  return g1(
    e,
    !1,
    d0,
    z0,
    $i
  );
}
// @__NO_SIDE_EFFECTS__
function s1(e) {
  return g1(
    e,
    !0,
    l0,
    u0,
    Ki
  );
}
function g1(e, t, s, i, n) {
  if (!K(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const o = n.get(e);
  if (o)
    return o;
  const a = h0(En(e));
  if (a === 0)
    return e;
  const r = new Proxy(
    e,
    a === 2 ? i : s
  );
  return n.set(e, r), r;
}
// @__NO_SIDE_EFFECTS__
function st(e) {
  return /* @__PURE__ */ Ne(e) ? /* @__PURE__ */ st(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Ne(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function xe(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function v1(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function $(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ $(t) : e;
}
function k0(e) {
  return !E(e, "__v_skip") && Object.isExtensible(e) && Li(e, "__v_skip", !0), e;
}
const ye = (e) => K(e) ? /* @__PURE__ */ ws(e) : e, nt = (e) => K(e) ? /* @__PURE__ */ s1(e) : e;
// @__NO_SIDE_EFFECTS__
function He(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function et(e) {
  return B0(e, !1);
}
function B0(e, t) {
  return /* @__PURE__ */ He(e) ? e : new g0(e, t);
}
class g0 {
  constructor(t, s) {
    this.dep = new k1(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = s ? t : /* @__PURE__ */ $(t), this._value = s ? t : ye(t), this.__v_isShallow = s;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const s = this._rawValue, i = this.__v_isShallow || /* @__PURE__ */ xe(t) || /* @__PURE__ */ Ne(t);
    t = i ? t : /* @__PURE__ */ $(t), De(t, s) && (this._rawValue = t, this._value = i ? t : ye(t), this.dep.trigger());
  }
}
function M(e) {
  return /* @__PURE__ */ He(e) ? e.value : e;
}
const v0 = {
  get: (e, t, s) => t === "__v_raw" ? e : M(Reflect.get(e, t, s)),
  set: (e, t, s, i) => {
    const n = e[t];
    return /* @__PURE__ */ He(n) && !/* @__PURE__ */ He(s) ? (n.value = s, !0) : Reflect.set(e, t, s, i);
  }
};
function ji(e) {
  return /* @__PURE__ */ st(e) ? e : new Proxy(e, v0);
}
class x0 {
  constructor(t, s, i) {
    this.fn = t, this.setter = s, this._value = void 0, this.dep = new k1(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = qt - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !s, this.isSSR = i;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    X !== this)
      return Pi(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Ci(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function y0(e, t, s = !1) {
  let i, n;
  return A(e) ? i = e : (i = e.get, n = e.set), new x0(i, n, s);
}
const ns = {}, ms = /* @__PURE__ */ new WeakMap();
let mt;
function b0(e, t = !1, s = mt) {
  if (s) {
    let i = ms.get(s);
    i || ms.set(s, i = []), i.push(e);
  }
}
function _0(e, t, s = G) {
  const { immediate: i, deep: n, once: o, scheduler: a, augmentJob: r, call: l } = s, H = (L) => n ? L : /* @__PURE__ */ xe(L) || n === !1 || n === 0 ? Je(L, 1) : Je(L);
  let c, z, u, k, _ = !1, R = !1;
  if (/* @__PURE__ */ He(e) ? (z = () => e.value, _ = /* @__PURE__ */ xe(e)) : /* @__PURE__ */ st(e) ? (z = () => H(e), _ = !0) : S(e) ? (R = !0, _ = e.some((L) => /* @__PURE__ */ st(L) || /* @__PURE__ */ xe(L)), z = () => e.map((L) => {
    if (/* @__PURE__ */ He(L))
      return L.value;
    if (/* @__PURE__ */ st(L))
      return H(L);
    if (A(L))
      return l ? l(L, 2) : L();
  })) : A(e) ? t ? z = l ? () => l(e, 2) : e : z = () => {
    if (u) {
      Ee();
      try {
        u();
      } finally {
        Ve();
      }
    }
    const L = mt;
    mt = c;
    try {
      return l ? l(e, 3, [k]) : e(k);
    } finally {
      mt = L;
    }
  } : z = We, t && n) {
    const L = z, ee = n === !0 ? 1 / 0 : n;
    z = () => Je(L(), ee);
  }
  const Z = e0(), N = () => {
    c.stop(), Z && Z.active && H1(Z.effects, c);
  };
  if (o && t) {
    const L = t;
    t = (...ee) => {
      try {
        return L(...ee);
      } finally {
        N();
      }
    };
  }
  let C = R ? new Array(e.length).fill(ns) : ns;
  const V = (L) => {
    if (!(!(c.flags & 1) || !c.dirty && !L))
      if (t) {
        const ee = c.run();
        if (L || n || _ || (R ? ee.some((F, D) => De(F, C[D])) : De(ee, C))) {
          const F = mt;
          Ee();
          try {
            u && u(), mt = c;
            const D = [
              ee,
              // pass undefined as the old value when it's changed for the first time
              C === ns ? void 0 : R && C[0] === ns ? [] : C,
              k
            ];
            C = ee, l ? l(t, 3, D) : (
              // @ts-expect-error
              t(...D)
            );
          } finally {
            mt = F, Ve();
          }
        }
      } else
        c.run();
  };
  return r && r(V), c = new Oi(z), c.scheduler = a ? () => a(V, !1) : V, k = (L) => b0(L, !1, c), u = c.onStop = () => {
    const L = ms.get(c);
    if (L) {
      if (l)
        l(L, 4);
      else
        for (const ee of L) ee();
      ms.delete(c);
    }
  }, t ? i ? V(!0) : C = c.run() : a ? a(V.bind(null, !0), !0) : c.run(), N.pause = c.pause.bind(c), N.resume = c.resume.bind(c), N.stop = N, N;
}
function Je(e, t = 1 / 0, s) {
  if (t <= 0 || !K(e) || e.__v_skip || (s = s || /* @__PURE__ */ new Map(), (s.get(e) || 0) >= t))
    return e;
  if (s.set(e, t), t--, /* @__PURE__ */ He(e))
    Je(e.value, t, s);
  else if (S(e))
    for (let i = 0; i < e.length; i++)
      Je(e[i], t, s);
  else if (cs(e) || tt(e))
    e.forEach((i) => {
      Je(i, t, s);
    });
  else if (wi(e)) {
    for (const i in e)
      Je(e[i], t, s);
    for (const i of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, i) && Je(e[i], t, s);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Jt(e, t, s, i) {
  try {
    return i ? e(...i) : e();
  } catch (n) {
    Qs(n, t, s);
  }
}
function Re(e, t, s, i) {
  if (A(e)) {
    const n = Jt(e, t, s, i);
    return n && bi(n) && n.catch((o) => {
      Qs(o, t, s, void 0, !0);
    }), n;
  }
  if (S(e)) {
    const n = [];
    for (let o = 0; o < e.length; o++)
      n.push(Re(e[o], t, s, i));
    return n;
  }
}
function Qs(e, t, s, i = !0, n = !1) {
  const o = t ? t.vnode : null, { errorHandler: a, throwUnhandledErrorInProduction: r } = t && t.appContext.config || G;
  if (t) {
    let l = t.parent;
    const H = t.proxy, c = `https://vuejs.org/error-reference/#runtime-${s}`;
    for (; l; ) {
      const z = l.ec;
      if (z && !l.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!n || l.scope.active)) {
        for (let u = 0; u < z.length; u++)
          if (z[u](e, H, c) === !1)
            return;
      }
      l = l.parent;
    }
    if (a) {
      Ee(), Jt(a, null, 10, [
        e,
        H,
        c
      ]), Ve();
      return;
    }
  }
  w0(e, s, o, i, r);
}
function w0(e, t, s, i = !0, n = !1) {
  if (n)
    throw e;
  console.error(e);
}
const he = [];
let we = -1;
const Te = [];
let Ye = null, gt = 0;
const Ui = /* @__PURE__ */ Promise.resolve();
let Hs = null;
function Gi(e) {
  const t = Hs || Ui;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Q0(e) {
  let t = we + 1, s = he.length;
  for (; t < s; ) {
    const i = t + s >>> 1, n = he[i], o = Vt(n);
    o < e || o === e && n.flags & 2 ? t = i + 1 : s = i;
  }
  return t;
}
function x1(e) {
  if (!(e.flags & 1)) {
    const t = Vt(e), s = he[he.length - 1];
    !s || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Vt(s) ? he.push(e) : he.splice(Q0(t), 0, e), e.flags |= 1, Ji();
  }
}
function Ji() {
  Hs || (Hs = Ui.then(Zi));
}
function L0(e) {
  if (!S(e))
    Ye && e.id === -1 ? Ye.splice(gt + 1, 0, e) : e.flags & 1 || (Te.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      Te.push(e[t]);
  Ji();
}
function Xi(e, t, s, i = we + 1) {
  for (; i < he.length; i++) {
    const n = he[i];
    if (n && n.flags & 2) {
      if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t))
        continue;
      he.splice(i, 1), i = e ? i - 1 : we, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
    }
  }
}
function Yi(e, t, s = 0) {
  if (Te.length) {
    let i = Te, n = 0;
    if (t) {
      i = [];
      for (let a = 0; a < Te.length; a++) {
        const r = Te[a];
        (r.i !== void 0 ? !r.i || r.i.uid < s : t.has(r)) ? Te[n++] = r : i.push(r);
      }
    }
    const o = [...new Set(i)].sort((a, r) => Vt(a) - Vt(r));
    if (Te.length = n, Ye) {
      for (let a = 0; a < o.length; a++)
        Ye.push(o[a]);
      return;
    }
    for (Ye = o, gt = 0; gt < Ye.length; gt++) {
      const a = Ye[gt];
      a.flags & 4 && (a.flags &= -2), a.flags & 8 || a(), a.flags &= -2;
    }
    Ye = null, gt = 0;
  }
}
let Ws = !1;
function R0(e, t) {
  if (Ws) {
    e();
    return;
  }
  const s = t === void 0 ? void 0 : new Set(Te);
  e(), Ws = !0;
  try {
    Xi(void 0, t), Yi(void 0, s, t);
  } finally {
    Ws = !1;
  }
}
const Vt = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function Zi(e) {
  try {
    for (we = 0; we < he.length; we++) {
      const t = he[we];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Jt(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; we < he.length; we++) {
      const t = he[we];
      t && (t.flags &= -2);
    }
    we = -1, he.length = 0, Yi(), Hs = null, (he.length || Te.length) && Zi();
  }
}
let ve = null, en = null;
function zs(e) {
  const t = ve;
  return ve = e, en = e && e.type.__scopeId || null, t;
}
function F0(e, t = ve, s) {
  if (!t || e._n)
    return e;
  const i = (...n) => {
    i._d && hs(-1);
    const o = zs(t), a = ut.length;
    let r;
    try {
      r = e(...n);
    } finally {
      for (let l = ut.length; l > a; l--) bn();
      zs(o), i._d && hs(1);
    }
    return r;
  };
  return i._n = !0, i._c = !0, i._d = !0, i;
}
function S0(e, t) {
  if (ve === null)
    return e;
  const s = Os(ve), i = e.dirs || (e.dirs = []);
  for (let n = 0; n < t.length; n++) {
    let [o, a, r, l = G] = t[n];
    o && (A(o) && (o = {
      mounted: o,
      updated: o
    }), o.deep && Je(a), i.push({
      dir: o,
      instance: s,
      value: a,
      oldValue: void 0,
      arg: r,
      modifiers: l
    }));
  }
  return e;
}
function dt(e, t, s, i) {
  let n = e;
  if (i === "beforeMount")
    e._mount = e;
  else if (i === "beforeUpdate") {
    const r = t && t._mount;
    r && (r._latest = e, e._mount = r);
  } else if (i === "mounted") {
    const r = e._latest;
    e._mount = e._latest = void 0, r && (n = r, r._mount = void 0);
  }
  const o = n.dirs, a = t && t.dirs;
  for (let r = 0; r < o.length; r++) {
    let l = o[r];
    a ? l.oldValue = a[r].value : i === "mounted" && l.oldValue !== void 0 && (l = ae({}, l, { oldValue: void 0 }));
    let H = l.dir[i];
    H && (Ee(), Re(H, s, 8, [
      e.el,
      l,
      n,
      t
    ]), Ve());
  }
}
function O0(e, t) {
  if (pe) {
    let s = pe.provides;
    const i = pe.parent && pe.parent.provides;
    i === s && (s = pe.provides = Object.create(i)), s[e] = t;
  }
}
function it(e, t, s = !1) {
  const i = Oo();
  if (i || xt) {
    let n = xt ? xt._context.provides : i ? i.parent == null || i.ce ? i.vnode.appContext && i.vnode.appContext.provides : i.parent.provides : void 0;
    if (n && e in n)
      return n[e];
    if (arguments.length > 1)
      return s && A(t) ? t.call(i && i.proxy) : t;
  }
}
const M0 = /* @__PURE__ */ Symbol.for("v-scx"), P0 = () => it(M0);
function qs(e, t, s) {
  return tn(e, t, s);
}
function tn(e, t, s = G) {
  const { immediate: i, deep: n, flush: o, once: a } = s, r = ae({}, s), l = t && i || !t && o !== "post";
  let H;
  if (jt) {
    if (o === "sync") {
      const k = P0();
      H = k.__watcherHandles || (k.__watcherHandles = []);
    } else if (!l) {
      const k = () => {
      };
      return k.stop = We, k.resume = We, k.pause = We, k;
    }
  }
  const c = pe;
  r.call = (k, _, R) => Re(k, c, _, R);
  let z = !1;
  o === "post" ? r.scheduler = (k) => {
    k.i = c, fe(k, c && c.suspense);
  } : o !== "sync" && (z = !0, r.scheduler = (k, _) => {
    _ ? k() : x1(k);
  }), r.augmentJob = (k) => {
    t && (k.flags |= 4), z && (k.flags |= 2, c && (k.id = c.uid, k.i = c));
  };
  const u = _0(e, t, r);
  return jt && (H ? H.push(u) : l && u()), u;
}
function A0(e, t, s) {
  const i = this.proxy, n = ie(e) ? e.includes(".") ? sn(i, e) : () => i[e] : e.bind(i, i);
  let o;
  A(t) ? o = t : (o = t.handler, s = t);
  const a = Xt(this), r = tn(n, o.bind(i), s);
  return a(), r;
}
function sn(e, t) {
  const s = t.split(".");
  return () => {
    let i = e;
    for (let n = 0; n < s.length && i; n++)
      i = i[s[n]];
    return i;
  };
}
const T0 = /* @__PURE__ */ Symbol("_vte"), Ls = (e) => e.__isTeleport, Es = /* @__PURE__ */ Symbol("_leaveCb");
function C0(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const s of e)
      if (s.type !== Fe) {
        t = s;
        break;
      }
  }
  return t;
}
function nn(e) {
  if (!y1(e))
    return Ls(e.type) && e.children ? C0(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: s } = e;
  if (s) {
    if (t & 16)
      return s[0];
    if (t & 32 && A(s.default))
      return s.default();
  }
}
function At(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const s = e.component.subTree;
    At(
      Ls(s.type) && nn(s) || s,
      t
    );
  } else if (e.shapeFlag & 128) {
    const s = e.suspense;
    if (s) {
      const i = s.isHydrating ? s.pendingBranch : s.activeBranch;
      i && At(i, t.clone(i));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === se && S(e.children)) {
    const s = mn(e.children, !1);
    s && At(s, t);
  }
}
function i1(e) {
  if (e.component)
    return i1(e.component.subTree);
  if (e.type === se) {
    const t = S(e.children) && mn(e.children, !1);
    return t ? i1(t) : void 0;
  }
  if (e.type !== Fe)
    return e;
}
// @__NO_SIDE_EFFECTS__
function Rs(e, t) {
  return A(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    ae({ name: e.name }, t, { setup: e })
  ) : e;
}
function on(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function N1(e, t) {
  let s;
  return !!((s = Object.getOwnPropertyDescriptor(e, t)) && !s.configurable);
}
const us = /* @__PURE__ */ new WeakMap();
function Tt(e, t, s, i, n = !1) {
  if (S(e)) {
    e.forEach(
      (R, Z) => Tt(
        R,
        t && (S(t) ? t[Z] : t),
        s,
        i,
        n
      )
    );
    return;
  }
  if (Ct(i) && !n) {
    i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && Tt(e, t, s, i.component.subTree);
    return;
  }
  const o = i.shapeFlag & 4 ? Os(i.component) : i.el, a = n ? null : o, { i: r, r: l } = e, H = t && t.r, c = r.refs === G ? r.refs = {} : r.refs, z = r.setupState, u = /* @__PURE__ */ $(z), k = z === G ? yi : (R) => N1(c, R) ? !1 : E(u, R), _ = (R, Z) => !(Z && N1(c, Z));
  if (H != null && H !== l) {
    if (I1(t), ie(H))
      c[H] = null, k(H) && (z[H] = null);
    else if (/* @__PURE__ */ He(H)) {
      const R = t;
      _(H, R.k) && (H.value = null), R.k && (c[R.k] = null);
    }
  }
  if (A(l))
    Jt(l, r, 12, [a, c]);
  else {
    const R = ie(l), Z = /* @__PURE__ */ He(l);
    if (R || Z) {
      const N = () => {
        if (e.f) {
          const C = R ? k(l) ? z[l] : c[l] : _() || !e.k ? l.value : c[e.k];
          if (n)
            S(C) && H1(C, o);
          else if (S(C))
            C.includes(o) || C.push(o);
          else if (R)
            c[l] = [o], k(l) && (z[l] = c[l]);
          else {
            const V = [o];
            _(l, e.k) && (l.value = V), e.k && (c[e.k] = V);
          }
        } else R ? (c[l] = a, k(l) && (z[l] = a)) : Z && (_(l, e.k) && (l.value = a), e.k && (c[e.k] = a));
      };
      if (a) {
        const C = () => {
          N(), us.delete(e);
        };
        C.id = -1, us.set(e, C), fe(C, s);
      } else
        I1(e), N();
    }
  }
}
function I1(e) {
  const t = us.get(e);
  t && (t.flags |= 8, us.delete(e));
}
ys().requestIdleCallback;
ys().cancelIdleCallback;
const Ct = (e) => !!e.type.__asyncLoader, y1 = (e) => e.type.__isKeepAlive;
function D0(e, t) {
  an(e, "a", t);
}
function W0(e, t) {
  an(e, "da", t);
}
function an(e, t, s = pe) {
  const i = e.__wdc || (e.__wdc = () => {
    let n = s;
    for (; n; ) {
      if (n.isDeactivated)
        return;
      n = n.parent;
    }
    return e();
  });
  if (Nt(t, i, s), s) {
    let n = s.parent;
    for (; n && n.parent; )
      y1(n.parent.vnode) && q0(i, t, s, n), n = n.parent;
  }
}
function q0(e, t, s, i) {
  const n = Nt(
    t,
    e,
    i,
    !0
    /* prepend */
  ), o = Nt(
    "um",
    () => H1(i[t], n),
    s
  );
  o.flags = 16;
}
function Nt(e, t, s = pe, i = !1) {
  if (s) {
    const n = s[e] || (s[e] = []), o = t.__weh || (t.__weh = (...a) => {
      Ee();
      const r = Xt(s), l = Re(t, s, e, a);
      return r(), Ve(), l;
    });
    return i ? n.unshift(o) : n.push(o), o;
  }
}
const Xe = (e) => (t, s = pe) => {
  (!jt || e === "sp") && Nt(e, (...i) => t(...i), s);
}, E0 = Xe("bm"), V0 = Xe("m"), N0 = Xe(
  "bu"
), I0 = Xe("u"), $0 = Xe(
  "bum"
), K0 = Xe("um"), j0 = Xe(
  "sp"
), U0 = Xe("rtg"), G0 = Xe("rtc");
function J0(e, t = pe) {
  Nt("ec", e, t);
}
const X0 = /* @__PURE__ */ Symbol.for("v-ndc");
function Ze(e, t, s, i) {
  let n;
  const o = s, a = S(e);
  if (a || ie(e)) {
    const r = a && /* @__PURE__ */ st(e);
    let l = !1, H = !1;
    r && (l = !/* @__PURE__ */ xe(e), H = /* @__PURE__ */ Ne(e), e = _s(e)), n = new Array(e.length);
    for (let c = 0, z = e.length; c < z; c++)
      n[c] = t(
        l ? H ? nt(ye(e[c])) : ye(e[c]) : e[c],
        c,
        void 0,
        o
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      n = [];
    else {
      n = new Array(e);
      for (let r = 0; r < e; r++)
        n[r] = t(r + 1, r, void 0, o);
    }
  else if (K(e))
    if (e[Symbol.iterator])
      n = Array.from(
        e,
        (r, l) => t(r, l, void 0, o)
      );
    else {
      const r = Object.keys(e);
      n = new Array(r.length);
      for (let l = 0, H = r.length; l < H; l++) {
        const c = r[l];
        n[l] = t(e[c], c, l, o);
      }
    }
  else
    n = [];
  return n;
}
const n1 = (e) => e ? Rn(e) ? Os(e) : n1(e.parent) : null, Dt = (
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
    $parent: (e) => n1(e.parent),
    $root: (e) => n1(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => ln(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      x1(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Gi.bind(e.proxy)),
    $watch: (e) => A0.bind(e)
  })
), Vs = (e, t) => e !== G && !e.__isScriptSetup && E(e, t), Y0 = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: s, setupState: i, data: n, props: o, accessCache: a, type: r, appContext: l } = e;
    if (t[0] !== "$") {
      const u = a[t];
      if (u !== void 0)
        switch (u) {
          case 1:
            return i[t];
          case 2:
            return n[t];
          case 4:
            return s[t];
          case 3:
            return o[t];
        }
      else {
        if (Vs(i, t))
          return a[t] = 1, i[t];
        if (n !== G && E(n, t))
          return a[t] = 2, n[t];
        if (E(o, t))
          return a[t] = 3, o[t];
        if (s !== G && E(s, t))
          return a[t] = 4, s[t];
        o1 && (a[t] = 0);
      }
    }
    const H = Dt[t];
    let c, z;
    if (H)
      return t === "$attrs" && ce(e.attrs, "get", ""), H(e);
    if (
      // css module (injected by vue-loader)
      (c = r.__cssModules) && (c = c[t])
    )
      return c;
    if (s !== G && E(s, t))
      return a[t] = 4, s[t];
    if (
      // global properties
      z = l.config.globalProperties, E(z, t)
    )
      return z[t];
  },
  set({ _: e }, t, s) {
    const { data: i, setupState: n, ctx: o } = e;
    return Vs(n, t) ? (n[t] = s, !0) : i !== G && E(i, t) ? (i[t] = s, !0) : E(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = s, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: s, ctx: i, appContext: n, props: o, type: a }
  }, r) {
    let l;
    return !!(s[r] || e !== G && r[0] !== "$" && E(e, r) || Vs(t, r) || E(o, r) || E(i, r) || E(Dt, r) || E(n.config.globalProperties, r) || (l = a.__cssModules) && l[r]);
  },
  defineProperty(e, t, s) {
    return s.get != null ? e._.accessCache[t] = 0 : E(s, "value") && this.set(e, t, s.value, null), Reflect.defineProperty(e, t, s);
  }
};
function $1(e) {
  return S(e) ? e.reduce(
    (t, s) => (t[s] = null, t),
    {}
  ) : e;
}
let o1 = !0;
function Z0(e) {
  const t = ln(e), s = e.proxy, i = e.ctx;
  o1 = !1, t.beforeCreate && K1(t.beforeCreate, e, "bc");
  const {
    // state
    data: n,
    computed: o,
    methods: a,
    watch: r,
    provide: l,
    inject: H,
    // lifecycle
    created: c,
    beforeMount: z,
    mounted: u,
    beforeUpdate: k,
    updated: _,
    activated: R,
    deactivated: Z,
    beforeDestroy: N,
    beforeUnmount: C,
    destroyed: V,
    unmounted: L,
    render: ee,
    renderTracked: F,
    renderTriggered: D,
    errorCaptured: te,
    serverPrefetch: Se,
    // public API
    expose: Ie,
    inheritAttrs: at,
    // assets
    components: ht,
    directives: pt,
    filters: _t
  } = t;
  if (H && eo(H, i, null), a)
    for (const Y in a) {
      const J = a[Y];
      A(J) && (i[Y] = J.bind(s));
    }
  if (n) {
    const Y = n.call(s, s);
    K(Y) && (e.data = /* @__PURE__ */ ws(Y));
  }
  if (o1 = !0, o)
    for (const Y in o) {
      const J = o[Y], rt = A(J) ? J.bind(s, s) : A(J.get) ? J.get.bind(s, s) : We, es = !A(J) && A(J.set) ? J.set.bind(s) : We, lt = oe({
        get: rt,
        set: es
      });
      Object.defineProperty(i, Y, {
        enumerable: !0,
        configurable: !0,
        get: () => lt.value,
        set: (be) => lt.value = be
      });
    }
  if (r)
    for (const Y in r)
      rn(r[Y], i, s, Y);
  if (l) {
    const Y = A(l) ? l.call(s) : l;
    Reflect.ownKeys(Y).forEach((J) => {
      O0(J, Y[J]);
    });
  }
  c && K1(c, e, "c");
  function ze(Y, J) {
    S(J) ? J.forEach((rt) => Y(rt.bind(s))) : J && Y(J.bind(s));
  }
  if (ze(E0, z), ze(V0, u), ze(N0, k), ze(I0, _), ze(D0, R), ze(W0, Z), ze(J0, te), ze(G0, F), ze(U0, D), ze($0, C), ze(K0, L), ze(j0, Se), S(Ie))
    if (Ie.length) {
      const Y = e.exposed || (e.exposed = {});
      Ie.forEach((J) => {
        Object.defineProperty(Y, J, {
          get: () => s[J],
          set: (rt) => s[J] = rt,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  ee && e.render === We && (e.render = ee), at != null && (e.inheritAttrs = at), ht && (e.components = ht), pt && (e.directives = pt), Se && on(e);
}
function eo(e, t, s = We) {
  S(e) && (e = a1(e));
  for (const i in e) {
    const n = e[i];
    let o;
    K(n) ? "default" in n ? o = it(
      n.from || i,
      n.default,
      !0
    ) : o = it(n.from || i) : o = it(n), /* @__PURE__ */ He(o) ? Object.defineProperty(t, i, {
      enumerable: !0,
      configurable: !0,
      get: () => o.value,
      set: (a) => o.value = a
    }) : t[i] = o;
  }
}
function K1(e, t, s) {
  Re(
    S(e) ? e.map((i) => i.bind(t.proxy)) : e.bind(t.proxy),
    t,
    s
  );
}
function rn(e, t, s, i) {
  let n = i.includes(".") ? sn(s, i) : () => s[i];
  if (ie(e)) {
    const o = t[e];
    A(o) && qs(n, o);
  } else if (A(e))
    qs(n, e.bind(s));
  else if (K(e))
    if (S(e))
      e.forEach((o) => rn(o, t, s, i));
    else {
      const o = A(e.handler) ? e.handler.bind(s) : t[e.handler];
      A(o) && qs(n, o, e);
    }
}
function ln(e) {
  const t = e.type, { mixins: s, extends: i } = t, {
    mixins: n,
    optionsCache: o,
    config: { optionMergeStrategies: a }
  } = e.appContext, r = o.get(t);
  let l;
  return r ? l = r : !n.length && !s && !i ? l = t : (l = {}, n.length && n.forEach(
    (H) => fs(l, H, a, !0)
  ), fs(l, t, a)), K(t) && o.set(t, l), l;
}
function fs(e, t, s, i = !1) {
  const { mixins: n, extends: o } = t;
  o && fs(e, o, s, !0), n && n.forEach(
    (a) => fs(e, a, s, !0)
  );
  for (const a in t)
    if (!(i && a === "expose")) {
      const r = to[a] || s && s[a];
      e[a] = r ? r(e[a], t[a]) : t[a];
    }
  return e;
}
const to = {
  data: j1,
  props: U1,
  emits: U1,
  // objects
  methods: Ft,
  computed: Ft,
  // lifecycle
  beforeCreate: ue,
  created: ue,
  beforeMount: ue,
  mounted: ue,
  beforeUpdate: ue,
  updated: ue,
  beforeDestroy: ue,
  beforeUnmount: ue,
  destroyed: ue,
  unmounted: ue,
  activated: ue,
  deactivated: ue,
  errorCaptured: ue,
  serverPrefetch: ue,
  // assets
  components: Ft,
  directives: Ft,
  // watch
  watch: io,
  // provide / inject
  provide: j1,
  inject: so
};
function j1(e, t) {
  return t ? e ? function() {
    return ae(
      A(e) ? e.call(this, this) : e,
      A(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function so(e, t) {
  return Ft(a1(e), a1(t));
}
function a1(e) {
  if (S(e)) {
    const t = {};
    for (let s = 0; s < e.length; s++)
      t[e[s]] = e[s];
    return t;
  }
  return e;
}
function ue(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Ft(e, t) {
  return e ? ae(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function U1(e, t) {
  return e ? S(e) && S(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : ae(
    /* @__PURE__ */ Object.create(null),
    $1(e),
    $1(t ?? {})
  ) : t;
}
function io(e, t) {
  if (!e) return t;
  if (!t) return e;
  const s = ae(/* @__PURE__ */ Object.create(null), e);
  for (const i in t)
    s[i] = ue(e[i], t[i]);
  return s;
}
function dn() {
  return {
    app: null,
    config: {
      isNativeTag: yi,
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
let no = 0;
function oo(e, t) {
  return function(i, n = null) {
    A(i) || (i = ae({}, i)), n != null && !K(n) && (n = null);
    const o = dn(), a = /* @__PURE__ */ new WeakSet(), r = [];
    let l = !1;
    const H = o.app = {
      _uid: no++,
      _component: i,
      _props: n,
      _container: null,
      _context: o,
      _instance: null,
      version: Wo,
      get config() {
        return o.config;
      },
      set config(c) {
      },
      use(c, ...z) {
        return a.has(c) || (c && A(c.install) ? (a.add(c), c.install(H, ...z)) : A(c) && (a.add(c), c(H, ...z))), H;
      },
      mixin(c) {
        return o.mixins.includes(c) || o.mixins.push(c), H;
      },
      component(c, z) {
        return z ? (o.components[c] = z, H) : o.components[c];
      },
      directive(c, z) {
        return z ? (o.directives[c] = z, H) : o.directives[c];
      },
      mount(c, z, u) {
        if (!l) {
          const k = H._ceVNode || me(i, n);
          return k.appContext = o, u === !0 ? u = "svg" : u === !1 && (u = void 0), e(k, c, u), l = !0, H._container = c, c.__vue_app__ = H, Os(k.component);
        }
      },
      onUnmount(c) {
        r.push(c);
      },
      unmount() {
        l && (Re(
          r,
          H._instance,
          16
        ), e(null, H._container), delete H._container.__vue_app__);
      },
      provide(c, z) {
        return o.provides[c] = z, H;
      },
      runWithContext(c) {
        const z = xt;
        xt = H;
        try {
          return c();
        } finally {
          xt = z;
        }
      }
    };
    return H;
  };
}
let xt = null;
const ao = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Qe(t)}Modifiers`] || e[`${ot(t)}Modifiers`];
function ro(e, t, ...s) {
  if (e.isUnmounted) return;
  const i = e.vnode.props || G;
  let n = s;
  const o = t.startsWith("update:"), a = o && ao(i, t.slice(7));
  a && (a.trim && (n = s.map((c) => ie(c) ? c.trim() : c)), a.number && (n = n.map(u1)));
  let r, l = i[r = Ps(t)] || // also try camelCase event handler (#2249)
  i[r = Ps(Qe(t))];
  !l && o && (l = i[r = Ps(ot(t))]), l && Re(
    l,
    e,
    6,
    n
  );
  const H = i[r + "Once"];
  if (H) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[r])
      return;
    e.emitted[r] = !0, Re(
      H,
      e,
      6,
      n
    );
  }
}
const lo = /* @__PURE__ */ new WeakMap();
function cn(e, t, s = !1) {
  const i = s ? lo : t.emitsCache, n = i.get(e);
  if (n !== void 0)
    return n;
  const o = e.emits;
  let a = {}, r = !1;
  if (!A(e)) {
    const l = (H) => {
      const c = cn(H, t, !0);
      c && (r = !0, ae(a, c));
    };
    !s && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !o && !r ? (K(e) && i.set(e, null), null) : (S(o) ? o.forEach((l) => a[l] = null) : ae(a, o), K(e) && i.set(e, a), a);
}
function Fs(e, t) {
  return !e || !gs(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), E(e, t[0].toLowerCase() + t.slice(1)) || E(e, ot(t)) || E(e, t));
}
function G1(e) {
  const {
    type: t,
    vnode: s,
    proxy: i,
    withProxy: n,
    propsOptions: [o],
    slots: a,
    attrs: r,
    emit: l,
    render: H,
    renderCache: c,
    props: z,
    data: u,
    setupState: k,
    ctx: _,
    inheritAttrs: R
  } = e, Z = zs(e);
  let N, C;
  try {
    if (s.shapeFlag & 4) {
      const L = n || i, ee = L;
      N = Ce(
        H.call(
          ee,
          L,
          c,
          z,
          k,
          u,
          _
        )
      ), C = r;
    } else {
      const L = t;
      N = Ce(
        L.length > 1 ? L(
          z,
          { attrs: r, slots: a, emit: l }
        ) : L(
          z,
          null
        )
      ), C = t.props ? r : co(r);
    }
  } catch (L) {
    ut.length = 0, Qs(L, e, 1), N = me(Fe);
  }
  let V = N;
  if (C && R !== !1) {
    const L = Object.keys(C), { shapeFlag: ee } = V;
    L.length && ee & 7 && (o && L.some(vs) && (C = mo(
      C,
      o
    )), V = yt(V, C, !1, !0));
  }
  if (s.dirs && (V = yt(V, null, !1, !0), V.dirs = V.dirs ? V.dirs.concat(s.dirs) : s.dirs), s.transition) {
    const L = Ls(V.type) && nn(V) || V;
    At(L, s.transition);
  }
  return N = V, zs(Z), N;
}
function mn(e, t = !0) {
  let s;
  for (let i = 0; i < e.length; i++) {
    const n = e[i];
    if ($t(n)) {
      if (n.type !== Fe || n.children === "v-if") {
        if (s)
          return;
        s = n;
      }
    } else
      return;
  }
  return s;
}
const co = (e) => {
  let t;
  for (const s in e)
    (s === "class" || s === "style" || gs(s)) && ((t || (t = {}))[s] = e[s]);
  return t;
}, mo = (e, t) => {
  const s = {};
  for (const i in e)
    (!vs(i) || !(i.slice(9) in t)) && (s[i] = e[i]);
  return s;
};
function Ho(e, t, s) {
  const { props: i, children: n, component: o } = e, { props: a, children: r, patchFlag: l } = t, H = o.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (s && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return i ? J1(i, a, H) : !!a;
    if (l & 8) {
      const c = t.dynamicProps;
      for (let z = 0; z < c.length; z++) {
        const u = c[z];
        if (Hn(a, i, u) && !Fs(H, u))
          return !0;
      }
    }
  } else
    return (n || r) && (!r || !r.$stable) ? !0 : i === a ? !1 : i ? a ? J1(i, a, H) : !0 : !!a;
  return !1;
}
function J1(e, t, s) {
  const i = Object.keys(t);
  if (i.length !== Object.keys(e).length)
    return !0;
  for (let n = 0; n < i.length; n++) {
    const o = i[n];
    if (!E(e, o) || Hn(t, e, o) && !Fs(s, o))
      return !0;
  }
  return !1;
}
function Hn(e, t, s) {
  const i = e[s], n = t[s];
  return s === "style" && K(i) && K(n) ? !bs(i, n) : i !== n;
}
function zo({ vnode: e, parent: t, suspense: s }, i) {
  for (; t; ) {
    const n = t.subTree;
    if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = i, e = n), n === e)
      (e = t.vnode).el = i, t = t.parent;
    else
      break;
  }
  s && s.activeBranch === e && (s.vnode.el = i);
}
const zn = {}, un = () => Object.create(zn), fn = (e) => Object.getPrototypeOf(e) === zn;
function uo(e, t, s, i = !1) {
  const n = {}, o = un();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), hn(e, t, n, o);
  for (const a in e.propsOptions[0])
    a in n || (n[a] = void 0);
  s ? e.props = i ? n : /* @__PURE__ */ p0(n) : e.type.props ? e.props = n : e.props = o, e.attrs = o;
}
function fo(e, t, s, i) {
  const {
    props: n,
    attrs: o,
    vnode: { patchFlag: a }
  } = e, r = /* @__PURE__ */ $(n), [l] = e.propsOptions;
  let H = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (i || a > 0) && !(a & 16)
  ) {
    if (a & 8) {
      const c = e.vnode.dynamicProps;
      for (let z = 0; z < c.length; z++) {
        let u = c[z];
        if (Fs(e.emitsOptions, u))
          continue;
        const k = t[u];
        if (l)
          if (E(o, u))
            k !== o[u] && (o[u] = k, H = !0);
          else {
            const _ = Qe(u);
            n[_] = r1(
              l,
              r,
              _,
              k,
              e,
              !1
            );
          }
        else
          k !== o[u] && (o[u] = k, H = !0);
      }
    }
  } else {
    hn(e, t, n, o) && (H = !0);
    let c;
    for (const z in r)
      (!t || // for camelCase
      !E(t, z) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((c = ot(z)) === z || !E(t, c))) && (l ? s && // for camelCase
      (s[z] !== void 0 || // for kebab-case
      s[c] !== void 0) && (n[z] = r1(
        l,
        r,
        z,
        void 0,
        e,
        !0
      )) : delete n[z]);
    if (o !== r)
      for (const z in o)
        (!t || !E(t, z)) && (delete o[z], H = !0);
  }
  H && Ge(e.attrs, "set", "");
}
function hn(e, t, s, i) {
  const [n, o] = e.propsOptions;
  let a = !1, r;
  if (t)
    for (let l in t) {
      if (Ot(l))
        continue;
      const H = t[l];
      let c;
      n && E(n, c = Qe(l)) ? !o || !o.includes(c) ? s[c] = H : (r || (r = {}))[c] = H : Fs(e.emitsOptions, l) || (!(l in i) || H !== i[l]) && (i[l] = H, a = !0);
    }
  if (o) {
    const l = /* @__PURE__ */ $(s), H = r || G;
    for (let c = 0; c < o.length; c++) {
      const z = o[c];
      s[z] = r1(
        n,
        l,
        z,
        H[z],
        e,
        !E(H, z)
      );
    }
  }
  return a;
}
function r1(e, t, s, i, n, o) {
  const a = e[s];
  if (a != null) {
    const r = E(a, "default");
    if (r && i === void 0) {
      const l = a.default;
      if (a.type !== Function && !a.skipFactory && A(l)) {
        const { propsDefaults: H } = n;
        if (s in H)
          i = H[s];
        else {
          const c = Xt(n);
          i = H[s] = l.call(
            null,
            t
          ), c();
        }
      } else
        i = l;
      n.ce && n.ce._setProp(s, i);
    }
    a[
      0
      /* shouldCast */
    ] && (o && !r ? i = !1 : a[
      1
      /* shouldCastTrue */
    ] && (i === "" || i === ot(s)) && (i = !0));
  }
  return i;
}
const ho = /* @__PURE__ */ new WeakMap();
function pn(e, t, s = !1) {
  const i = s ? ho : t.propsCache, n = i.get(e);
  if (n)
    return n;
  const o = e.props, a = {}, r = [];
  let l = !1;
  if (!A(e)) {
    const c = (z) => {
      l = !0;
      const [u, k] = pn(z, t, !0);
      ae(a, u), k && r.push(...k);
    };
    !s && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  if (!o && !l)
    return K(e) && i.set(e, Ht), Ht;
  if (S(o))
    for (let c = 0; c < o.length; c++) {
      const z = Qe(o[c]);
      X1(z) && (a[z] = G);
    }
  else if (o)
    for (const c in o) {
      const z = Qe(c);
      if (X1(z)) {
        const u = o[c], k = a[z] = S(u) || A(u) ? { type: u } : ae({}, u), _ = k.type;
        let R = !1, Z = !0;
        if (S(_))
          for (let N = 0; N < _.length; ++N) {
            const C = _[N], V = A(C) && C.name;
            if (V === "Boolean") {
              R = !0;
              break;
            } else V === "String" && (Z = !1);
          }
        else
          R = A(_) && _.name === "Boolean";
        k[
          0
          /* shouldCast */
        ] = R, k[
          1
          /* shouldCastTrue */
        ] = Z, (R || E(k, "default")) && r.push(z);
      }
    }
  const H = [a, r];
  return K(e) && i.set(e, H), H;
}
function X1(e) {
  return e[0] !== "$" && !Ot(e);
}
const b1 = (e) => e === "_" || e === "_ctx" || e === "$stable", _1 = (e) => S(e) ? e.map(Ce) : [Ce(e)], po = (e, t, s) => {
  if (t._n)
    return t;
  const i = F0((...n) => _1(t(...n)), s);
  return i._c = !1, i;
}, kn = (e, t, s) => {
  const i = e._ctx;
  for (const n in e) {
    if (b1(n)) continue;
    const o = e[n];
    if (A(o))
      t[n] = po(n, o, i);
    else if (o != null) {
      const a = _1(o);
      t[n] = () => a;
    }
  }
}, Bn = (e, t) => {
  const s = _1(t);
  e.slots.default = () => s;
}, gn = (e, t, s) => {
  for (const i in t)
    (s || !b1(i)) && (e[i] = t[i]);
}, ko = (e, t, s) => {
  const i = e.slots = un();
  if (e.vnode.shapeFlag & 32) {
    const n = t._;
    n ? (gn(i, t, s), s && Li(i, "_", n, !0)) : kn(t, i);
  } else t && Bn(e, t);
}, Bo = (e, t, s) => {
  const { vnode: i, slots: n } = e;
  let o = !0, a = G;
  if (i.shapeFlag & 32) {
    const r = t._;
    r ? s && r === 1 ? o = !1 : gn(n, t, s) : (o = !t.$stable, kn(t, n)), a = t;
  } else t && (Bn(e, t), a = { default: 1 });
  if (o)
    for (const r in n)
      !b1(r) && a[r] == null && delete n[r];
}, fe = _o;
function go(e) {
  return vo(e);
}
function vo(e, t) {
  const s = ys();
  s.__VUE__ = !0;
  const {
    insert: i,
    remove: n,
    patchProp: o,
    createElement: a,
    createText: r,
    createComment: l,
    setText: H,
    setElementText: c,
    parentNode: z,
    nextSibling: u,
    setScopeId: k = We,
    insertStaticContent: _
  } = e, R = (d, m, f, g = null, h = null, B = null, y = void 0, x = null, v = !!m.dynamicChildren) => {
    if (d === m)
      return;
    d && !Rt(d, m) && (g = ts(d), be(d, h, B, !0), d = null), m.patchFlag === -2 && (v = !1, m.dynamicChildren = null), m.dynamicChildren && d && d.dynamicChildren && d.dynamicChildren.hasOnce && (m.dynamicChildren === Ht && (m.dynamicChildren = []), m.dynamicChildren.hasOnce = !0);
    const { type: p, ref: w, shapeFlag: b } = m;
    switch (p) {
      case Ss:
        Z(d, m, f, g);
        break;
      case Fe:
        N(d, m, f, g);
        break;
      case Is:
        d == null && C(m, f, g, y);
        break;
      case se:
        ht(
          d,
          m,
          f,
          g,
          h,
          B,
          y,
          x,
          v
        );
        break;
      default:
        b & 1 ? ee(
          d,
          m,
          f,
          g,
          h,
          B,
          y,
          x,
          v
        ) : b & 6 ? pt(
          d,
          m,
          f,
          g,
          h,
          B,
          y,
          x,
          v
        ) : (b & 64 || b & 128) && p.process(
          d,
          m,
          f,
          g,
          h,
          B,
          y,
          x,
          v,
          Qt
        );
    }
    w != null && h ? Tt(w, d && d.ref, B, m || d, !m) : w == null && d && d.ref != null && Tt(d.ref, null, B, d, !0);
  }, Z = (d, m, f, g) => {
    if (d == null)
      i(
        m.el = r(m.children),
        f,
        g
      );
    else {
      const h = m.el = d.el;
      m.children !== d.children && H(h, m.children);
    }
  }, N = (d, m, f, g) => {
    d == null ? i(
      m.el = l(m.children || ""),
      f,
      g
    ) : m.el = d.el;
  }, C = (d, m, f, g) => {
    [d.el, d.anchor] = _(
      d.children,
      m,
      f,
      g,
      d.el,
      d.anchor
    );
  }, V = ({ el: d, anchor: m }, f, g) => {
    let h;
    for (; d && d !== m; )
      h = u(d), i(d, f, g), d = h;
    i(m, f, g);
  }, L = ({ el: d, anchor: m }) => {
    let f;
    for (; d && d !== m; )
      f = u(d), n(d), d = f;
    n(m);
  }, ee = (d, m, f, g, h, B, y, x, v) => {
    if (m.type === "svg" ? y = "svg" : m.type === "math" && (y = "mathml"), d == null)
      F(
        m,
        f,
        g,
        h,
        B,
        y,
        x,
        v
      );
    else {
      const p = d.el && d.el._isVueCE ? d.el : null;
      try {
        p && p._beginPatch(), Se(
          d,
          m,
          h,
          B,
          y,
          x,
          v
        );
      } finally {
        p && p._endPatch();
      }
    }
  }, F = (d, m, f, g, h, B, y, x) => {
    let v, p;
    const { props: w, shapeFlag: b, transition: Q, dirs: O } = d;
    if (v = d.el = a(
      d.type,
      B,
      w && w.is,
      w
    ), b & 8 ? c(v, d.children) : b & 16 && te(
      d.children,
      v,
      null,
      g,
      h,
      Ns(d, B),
      y,
      x
    ), O && dt(d, null, g, "created"), D(v, d, d.scopeId, y, g), w) {
      for (const U in w)
        U !== "value" && !Ot(U) && o(v, U, null, w[U], B, g);
      "value" in w && o(v, "value", null, w.value, B), (p = w.onVnodeBeforeMount) && Pe(p, g, d);
    }
    O && dt(d, null, g, "beforeMount");
    const W = xo(h, Q);
    W ? Q.beforeEnter(v) : Q && !Q.persisted && (v[bo] = !0), i(v, m, f), ((p = w && w.onVnodeMounted) || W || O) && fe(() => {
      try {
        p && Pe(p, g, d), W && Q.enter(v), O && dt(d, null, g, "mounted");
      } finally {
      }
    }, h);
  }, D = (d, m, f, g, h) => {
    if (f && k(d, f), g)
      for (let B = 0; B < g.length; B++)
        k(d, g[B]);
    if (h) {
      let B = h.subTree;
      if (m === B || yn(B.type) && (B.ssContent === m || B.ssFallback === m)) {
        const y = h.vnode;
        D(
          d,
          y,
          y.scopeId,
          y.slotScopeIds,
          h.parent
        );
      }
    }
  }, te = (d, m, f, g, h, B, y, x, v = 0) => {
    for (let p = v; p < d.length; p++) {
      const w = d[p] = x ? Ue(d[p]) : Ce(d[p]);
      R(
        null,
        w,
        m,
        f,
        g,
        h,
        B,
        y,
        x
      );
    }
  }, Se = (d, m, f, g, h, B, y) => {
    const x = m.el = d.el;
    let { patchFlag: v, dynamicChildren: p, dirs: w } = m;
    v |= d.patchFlag & 16;
    const b = d.props || G, Q = m.props || G;
    let O;
    if (f && ct(f, !1), (O = Q.onVnodeBeforeUpdate) && Pe(O, f, m, d), w && dt(m, d, f, "beforeUpdate"), f && ct(f, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    p && (!d.dynamicChildren || d.dynamicChildren.length !== p.length) && (v = 0, y = !1, p = null), (b.innerHTML && Q.innerHTML == null || b.textContent && Q.textContent == null) && c(x, ""), p ? Ie(
      d.dynamicChildren,
      p,
      x,
      f,
      g,
      Ns(m, h),
      B
    ) : y || J(
      d,
      m,
      x,
      null,
      f,
      g,
      Ns(m, h),
      B,
      !1
    ), v > 0) {
      if (v & 16)
        at(x, b, Q, f, h);
      else if (v & 2 && b.class !== Q.class && o(x, "class", null, Q.class, h), v & 4 && o(x, "style", b.style, Q.style, h), v & 8) {
        const W = m.dynamicProps;
        for (let U = 0; U < W.length; U++) {
          const j = W[U], ne = b[j], le = Q[j];
          (le !== ne || j === "value") && o(x, j, ne, le, h, f);
        }
      }
      v & 1 && d.children !== m.children && c(x, m.children);
    } else !y && p == null && at(x, b, Q, f, h);
    ((O = Q.onVnodeUpdated) || w) && fe(() => {
      O && Pe(O, f, m, d), w && dt(m, d, f, "updated");
    }, g);
  }, Ie = (d, m, f, g, h, B, y) => {
    for (let x = 0; x < m.length; x++) {
      const v = d[x], p = m[x], w = v.el || Wt(v), b = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        w && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (v.type === se || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Rt(v, p) || // - In the case of a component, it could contain anything.
        v.shapeFlag & 198) ? z(w) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          f
        )
      );
      R(
        v,
        p,
        b,
        null,
        g,
        h,
        B,
        y,
        !0
      );
    }
  }, at = (d, m, f, g, h) => {
    if (m !== f) {
      if (m !== G)
        for (const B in m)
          !Ot(B) && !(B in f) && o(
            d,
            B,
            m[B],
            null,
            h,
            g
          );
      for (const B in f) {
        if (Ot(B)) continue;
        const y = f[B], x = m[B];
        y !== x && B !== "value" && o(d, B, x, y, h, g);
      }
      "value" in f && o(d, "value", m.value, f.value, h);
    }
  }, ht = (d, m, f, g, h, B, y, x, v) => {
    const p = m.el = d ? d.el : r(""), w = m.anchor = d ? d.anchor : r("");
    let { patchFlag: b, dynamicChildren: Q, slotScopeIds: O } = m;
    O && (x = x ? x.concat(O) : O), d == null ? (i(p, f, g), i(w, f, g), te(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      m.children || [],
      f,
      w,
      h,
      B,
      y,
      x,
      v
    )) : b > 0 && b & 64 && Q && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    d.dynamicChildren && d.dynamicChildren.length === Q.length ? (Ie(
      d.dynamicChildren,
      Q,
      f,
      h,
      B,
      y,
      x
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (m.key != null || h && m === h.subTree) && vn(
      d,
      m,
      !0
      /* shallow */
    )) : J(
      d,
      m,
      f,
      w,
      h,
      B,
      y,
      x,
      v
    );
  }, pt = (d, m, f, g, h, B, y, x, v) => {
    m.slotScopeIds = x, d == null ? m.shapeFlag & 512 ? h.ctx.activate(
      m,
      f,
      g,
      y,
      v
    ) : _t(
      m,
      f,
      g,
      h,
      B,
      y,
      v
    ) : L1(d, m, v);
  }, _t = (d, m, f, g, h, B, y) => {
    const x = d.component = So(
      d,
      g,
      h
    );
    if (y1(d) && (x.ctx.renderer = Qt), Mo(x, !1, y), x.asyncDep) {
      if (h && h.registerDep(
        x,
        ze,
        y,
        B
      ), !d.el) {
        const v = x.subTree = me(Fe);
        N(null, v, m, f), d.placeholder = v.el;
      }
    } else
      ze(
        x,
        d,
        m,
        f,
        h,
        B,
        y
      );
  }, L1 = (d, m, f) => {
    const g = m.component = d.component;
    if (Ho(d, m, f))
      if (g.asyncDep && !g.asyncResolved) {
        m.el = d.el, m.placeholder = d.placeholder, Y(g, m, f);
        return;
      } else
        g.next = m, g.update();
    else
      m.el = d.el, m.placeholder = d.placeholder, g.vnode = m;
  }, ze = (d, m, f, g, h, B, y) => {
    const x = () => {
      if (d.isMounted) {
        let { next: b, bu: Q, u: O, parent: W, vnode: U } = d;
        {
          const Oe = xn(d);
          if (Oe) {
            b && (b.el = U.el, Y(d, b, y)), Oe.asyncDep.then(() => {
              const $e = () => {
                d.job.flags & 8 || (h && h.pendingBranch ? fe($e, h) : p());
              };
              $e.flags = 48, fe($e, h);
            });
            return;
          }
        }
        let j = b, ne;
        ct(d, !1), b ? (b.el = U.el, Y(d, b, y)) : b = U, Q && ls(Q), (ne = b.props && b.props.onVnodeBeforeUpdate) && Pe(ne, W, b, U), ct(d, !0);
        const le = G1(d), _e = d.subTree;
        d.subTree = le, R(
          _e,
          le,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          z(
            _e.el || Wt(_e)
          ),
          // anchor may have changed if it's in a fragment
          ts(_e),
          d,
          h,
          B
        ), b.el = le.el, j === null && zo(d, le.el), O && fe(O, h), (ne = b.props && b.props.onVnodeUpdated) && fe(
          () => Pe(ne, W, b, U),
          h
        );
      } else {
        let b;
        const { el: Q, props: O } = m, { bm: W, m: U, parent: j, root: ne, type: le } = d, _e = Ct(m);
        ct(d, !1), W && ls(W), !_e && (b = O && O.onVnodeBeforeMount) && Pe(b, j, m), ct(d, !0);
        {
          ne.ce && ne.ce._hasShadowRoot() && ne.ce._injectChildStyle(
            le,
            d.parent ? d.parent.type : void 0
          );
          const Oe = d.subTree = G1(d);
          R(
            null,
            Oe,
            f,
            g,
            d,
            h,
            B
          ), m.el = Oe.el;
        }
        if (U && fe(U, h), !_e && (b = O && O.onVnodeMounted)) {
          const Oe = m;
          fe(
            () => Pe(b, j, Oe),
            h
          );
        }
        (m.shapeFlag & 256 || j && Ct(j.vnode) && j.vnode.shapeFlag & 256) && d.a && fe(d.a, h), d.isMounted = !0, m = f = g = null;
      }
    };
    d.scope.on();
    const v = d.effect = new Oi(x);
    d.scope.off();
    const p = d.update = v.run.bind(v), w = d.job = v.runIfDirty.bind(v);
    w.i = d, w.id = d.uid, v.scheduler = () => x1(w), ct(d, !0), p();
  }, Y = (d, m, f) => {
    m.component = d;
    const g = d.vnode.props;
    d.vnode = m, d.next = null, fo(d, m.props, g, f), Bo(d, m.children, f), Ee(), Xi(d), Ve();
  }, J = (d, m, f, g, h, B, y, x, v = !1) => {
    const p = d && d.children, w = d ? d.shapeFlag : 0, b = m.children, { patchFlag: Q, shapeFlag: O } = m;
    if (Q > 0) {
      if (Q & 128) {
        es(
          p,
          b,
          f,
          g,
          h,
          B,
          y,
          x,
          v
        );
        return;
      } else if (Q & 256) {
        rt(
          p,
          b,
          f,
          g,
          h,
          B,
          y,
          x,
          v
        );
        return;
      }
    }
    O & 8 ? (w & 16 && wt(p, h, B), b !== p && c(f, b)) : w & 16 ? O & 16 ? es(
      p,
      b,
      f,
      g,
      h,
      B,
      y,
      x,
      v
    ) : wt(p, h, B, !0) : (w & 8 && c(f, ""), O & 16 && te(
      b,
      f,
      g,
      h,
      B,
      y,
      x,
      v
    ));
  }, rt = (d, m, f, g, h, B, y, x, v) => {
    d = d || Ht, m = m || Ht;
    const p = d.length, w = m.length, b = Math.min(p, w);
    let Q;
    for (Q = 0; Q < b; Q++) {
      const O = m[Q] = v ? Ue(m[Q]) : Ce(m[Q]);
      R(
        d[Q],
        O,
        f,
        null,
        h,
        B,
        y,
        x,
        v
      );
    }
    p > w ? wt(
      d,
      h,
      B,
      !0,
      !1,
      b
    ) : te(
      m,
      f,
      g,
      h,
      B,
      y,
      x,
      v,
      b
    );
  }, es = (d, m, f, g, h, B, y, x, v) => {
    let p = 0;
    const w = m.length;
    let b = d.length - 1, Q = w - 1;
    for (; p <= b && p <= Q; ) {
      const O = d[p], W = m[p] = v ? Ue(m[p]) : Ce(m[p]);
      if (Rt(O, W))
        R(
          O,
          W,
          f,
          null,
          h,
          B,
          y,
          x,
          v
        );
      else
        break;
      p++;
    }
    for (; p <= b && p <= Q; ) {
      const O = d[b], W = m[Q] = v ? Ue(m[Q]) : Ce(m[Q]);
      if (Rt(O, W))
        R(
          O,
          W,
          f,
          null,
          h,
          B,
          y,
          x,
          v
        );
      else
        break;
      b--, Q--;
    }
    if (p > b) {
      if (p <= Q) {
        const O = Q + 1, W = O < w ? m[O].el : g;
        for (; p <= Q; )
          R(
            null,
            m[p] = v ? Ue(m[p]) : Ce(m[p]),
            f,
            W,
            h,
            B,
            y,
            x,
            v
          ), p++;
      }
    } else if (p > Q)
      for (; p <= b; )
        be(d[p], h, B, !0), p++;
    else {
      const O = p, W = p, U = /* @__PURE__ */ new Map();
      for (p = W; p <= Q; p++) {
        const ke = m[p] = v ? Ue(m[p]) : Ce(m[p]);
        ke.key != null && U.set(ke.key, p);
      }
      let j, ne = 0;
      const le = Q - W + 1;
      let _e = !1, Oe = 0;
      const $e = new Array(le);
      for (p = 0; p < le; p++) $e[p] = 0;
      for (p = O; p <= b; p++) {
        const ke = d[p];
        if (ne >= le) {
          be(ke, h, B, !0);
          continue;
        }
        let Me;
        if (ke.key != null)
          Me = U.get(ke.key);
        else
          for (j = W; j <= Q; j++)
            if ($e[j - W] === 0 && Rt(ke, m[j])) {
              Me = j;
              break;
            }
        Me === void 0 ? be(ke, h, B, !0) : ($e[Me - W] = p + 1, Me >= Oe ? Oe = Me : _e = !0, R(
          ke,
          m[Me],
          f,
          null,
          h,
          B,
          y,
          x,
          v
        ), ne++);
      }
      const O1 = _e ? yo($e) : Ht;
      for (j = O1.length - 1, p = le - 1; p >= 0; p--) {
        const ke = W + p, Me = m[ke], M1 = m[ke + 1], P1 = ke + 1 < w ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          M1.el || Wt(M1)
        ) : g;
        $e[p] === 0 ? R(
          null,
          Me,
          f,
          P1,
          h,
          B,
          y,
          x,
          v
        ) : _e && (j < 0 || p !== O1[j] ? lt(Me, f, P1, 2) : j--);
      }
    }
  }, lt = (d, m, f, g, h = null) => {
    const { el: B, type: y, transition: x, children: v, shapeFlag: p } = d;
    if (p & 6) {
      lt(d.component.subTree, m, f, g);
      return;
    }
    if (p & 128) {
      d.suspense.move(m, f, g);
      return;
    }
    if (p & 64) {
      y.move(d, m, f, Qt);
      return;
    }
    if (y === se) {
      i(B, m, f);
      for (let b = 0; b < v.length; b++)
        lt(v[b], m, f, g);
      i(d.anchor, m, f);
      return;
    }
    if (y === Is) {
      V(d, m, f);
      return;
    }
    if (g !== 2 && p & 1 && x)
      if (g === 0)
        x.persisted && !B[Es] ? i(B, m, f) : (x.beforeEnter(B), i(B, m, f), fe(() => x.enter(B), h));
      else {
        const { leave: b, delayLeave: Q, afterLeave: O } = x, W = () => {
          d.ctx.isUnmounted ? n(B) : i(B, m, f);
        }, U = () => {
          const j = B._isLeaving || !!B[Es];
          B._isLeaving && B[Es](
            !0
            /* cancelled */
          ), x.persisted && !j ? W() : b(B, () => {
            W(), O && O();
          });
        };
        Q ? Q(B, W, U) : U();
      }
    else
      i(B, m, f);
  }, be = (d, m, f, g = !1, h = !1) => {
    const {
      type: B,
      props: y,
      ref: x,
      children: v,
      dynamicChildren: p,
      shapeFlag: w,
      patchFlag: b,
      dirs: Q,
      cacheIndex: O,
      memo: W
    } = d;
    if ((b === -2 || p && p.hasOnce) && (h = !1), x != null && (Ee(), Tt(x, null, f, d, !0), Ve()), O != null && (!d.ctx || d.ctx === m) && (m.renderCache[O] = void 0), w & 256 && m.ctx.deactivate(d))
      return;
    const U = w & 1 && Q, j = !Ct(d);
    let ne;
    if (j && (ne = y && y.onVnodeBeforeUnmount) && Pe(ne, m, d), w & 6)
      Cn(d.component, f, g);
    else {
      if (w & 128) {
        d.suspense.unmount(f, g);
        return;
      }
      U && dt(d, null, m, "beforeUnmount"), w & 64 ? d.type.remove(
        d,
        m,
        f,
        Qt,
        g
      ) : p && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !p.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (B !== se || b > 0 && b & 64) ? wt(
        p,
        m,
        f,
        !1,
        !0
      ) : (B === se && b & 384 || !h && w & 16) && wt(v, m, f), g && R1(d);
    }
    const le = W != null && O == null;
    (j && (ne = y && y.onVnodeUnmounted) || U || le) && fe(() => {
      ne && Pe(ne, m, d), U && dt(d, null, m, "unmounted"), le && (d.el = null);
    }, f);
  }, R1 = (d) => {
    const { type: m, el: f, anchor: g, transition: h } = d, B = m === se;
    if (B && !h) {
      F1(f, g);
      return;
    }
    if (m === Is) {
      L(d), h && !h.persisted && h.afterLeave && h.afterLeave();
      return;
    }
    const y = B ? i1(d) : d, x = () => {
      B ? z(f) && F1(f, g) : n(f), h && !h.persisted && h.afterLeave && h.afterLeave();
    };
    if (y && y.shapeFlag & 1 && h && !h.persisted) {
      const { leave: v, delayLeave: p } = h, w = y.el, b = () => v(w, x);
      p ? p(w, x, b) : b();
    } else
      x();
  }, F1 = (d, m) => {
    let f;
    for (; d !== m; )
      f = u(d), n(d), d = f;
    n(m);
  }, Cn = (d, m, f) => {
    const { bum: g, scope: h, job: B, subTree: y, um: x, m: v, a: p } = d;
    Y1(v), Y1(p), g && ls(g), h.stop(), B ? (B.flags |= 8, be(y, d, m, f)) : y && (y.transition = d.vnode.transition, be(y, d, m, f)), x && fe(x, m);
    const w = () => {
      d.isUnmounted = !0;
    };
    w.flags = 16, fe(w, m);
  }, wt = (d, m, f, g = !1, h = !1, B = 0) => {
    for (let y = B; y < d.length; y++)
      be(d[y], m, f, g, h);
  }, ts = (d) => {
    if (d.shapeFlag & 6)
      return ts(d.component.subTree);
    if (d.shapeFlag & 128)
      return d.suspense.next();
    const m = u(d.anchor || d.el), f = m && m[T0];
    return f ? u(f) : m;
  }, S1 = (d, m, f) => {
    const g = d && m._vnode ? void 0 : d && d.component ? d.component.uid : Fo();
    R0(() => {
      d == null ? m._vnode && be(m._vnode, null, null, !0) : R(
        m._vnode || null,
        d,
        m,
        null,
        null,
        null,
        f
      ), m._vnode = d;
    }, g);
  }, Qt = {
    p: R,
    um: be,
    m: lt,
    r: R1,
    mt: _t,
    mc: te,
    pc: J,
    pbc: Ie,
    n: ts,
    o: e
  };
  return {
    render: S1,
    hydrate: void 0,
    createApp: oo(S1)
  };
}
function Ns({ type: e, props: t }, s) {
  return s === "svg" && e === "foreignObject" || s === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : s;
}
function ct({ effect: e, job: t }, s) {
  s ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function xo(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function vn(e, t, s = !1) {
  const i = e.children, n = t.children;
  if (S(i) && S(n))
    for (let o = 0; o < i.length; o++) {
      const a = i[o];
      let r = n[o];
      r.shapeFlag & 1 && !r.dynamicChildren && ((r.patchFlag <= 0 || r.patchFlag === 32) && (r = n[o] = Ue(n[o]), r.el = a.el), !s && r.patchFlag !== -2 && vn(a, r)), r.type === Ss && (r.patchFlag === -1 && (r = n[o] = Ue(r)), r.el = a.el), r.type === Fe && !r.el && (r.el = a.el);
    }
}
function yo(e) {
  const t = e.slice(), s = [0];
  let i, n, o, a, r;
  const l = e.length;
  for (i = 0; i < l; i++) {
    const H = e[i];
    if (H !== 0) {
      if (n = s[s.length - 1], e[n] < H) {
        t[i] = n, s.push(i);
        continue;
      }
      for (o = 0, a = s.length - 1; o < a; )
        r = o + a >> 1, e[s[r]] < H ? o = r + 1 : a = r;
      H < e[s[o]] && (o > 0 && (t[i] = s[o - 1]), s[o] = i);
    }
  }
  for (o = s.length, a = s[o - 1]; o-- > 0; )
    s[o] = a, a = t[a];
  return s;
}
function xn(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : xn(t);
}
function Y1(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Wt(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Wt(t.subTree);
  const s = e.suspense;
  return s && s.activeBranch ? Wt(s.activeBranch) : null;
}
const yn = (e) => e.__isSuspense, bo = /* @__PURE__ */ Symbol("_deferredEnter");
function _o(e, t) {
  t && t.pendingBranch ? S(e) ? t.effects.push(...e) : t.effects.push(e) : L0(e);
}
const se = /* @__PURE__ */ Symbol.for("v-fgt"), Ss = /* @__PURE__ */ Symbol.for("v-txt"), Fe = /* @__PURE__ */ Symbol.for("v-cmt"), Is = /* @__PURE__ */ Symbol.for("v-stc"), ut = [];
let ge = null;
function q(e = !1) {
  ut.push(ge = e ? null : []);
}
function bn() {
  ut.pop(), ge = ut[ut.length - 1] || null;
}
let It = 1;
function hs(e, t = !1) {
  It += e, e < 0 && ge && t && (ge.hasOnce = !0);
}
function _n(e) {
  return e.dynamicChildren = It > 0 ? ge || Ht : null, bn(), It > 0 && ge && ge.push(e), e;
}
function I(e, t, s, i, n, o) {
  return _n(
    T(
      e,
      t,
      s,
      i,
      n,
      o,
      !0
    )
  );
}
function l1(e, t, s, i, n) {
  return _n(
    me(
      e,
      t,
      s,
      i,
      n,
      !0
    )
  );
}
function $t(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Rt(e, t) {
  return e.type === t.type && e.key === t.key;
}
const wn = ({ key: e }) => e ?? null, ds = ({
  ref: e,
  ref_key: t,
  ref_for: s
}) => (typeof e == "number" && (e = "" + e), e != null ? ie(e) || /* @__PURE__ */ He(e) || A(e) ? { i: ve, r: e, k: t, f: !!s } : e : null);
function T(e, t = null, s = null, i = 0, n = null, o = e === se ? 0 : 1, a = !1, r = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && wn(t),
    ref: t && ds(t),
    scopeId: en,
    slotScopeIds: null,
    children: s,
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
    shapeFlag: o,
    patchFlag: i,
    dynamicProps: n,
    dynamicChildren: null,
    appContext: null,
    ctx: ve
  };
  return r ? (ps(l, s), o & 128 && e.normalize(l)) : s && (l.shapeFlag |= ie(s) ? 8 : 16), It > 0 && // avoid a block node from tracking itself
  !a && // has current parent block
  ge && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || o & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && ge.push(l), l;
}
const me = wo;
function wo(e, t = null, s = null, i = 0, n = null, o = !1) {
  if ((!e || e === X0) && (e = Fe), $t(e)) {
    const r = yt(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return s && ps(r, s), It > 0 && !o && ge && (r.shapeFlag & 6 ? ge[ge.indexOf(e)] = r : ge.push(r)), r.patchFlag = -2, r;
  }
  if (Co(e) && (e = e.__vccOpts), t) {
    t = Qo(t);
    let { class: r, style: l } = t;
    r && !ie(r) && (t.class = Gt(r)), K(l) && (/* @__PURE__ */ v1(l) && !S(l) && (l = ae({}, l)), t.style = Ut(l));
  }
  const a = ie(e) ? 1 : yn(e) ? 128 : Ls(e) ? 64 : K(e) ? 4 : A(e) ? 2 : 0;
  return T(
    e,
    t,
    s,
    i,
    n,
    a,
    o,
    !0
  );
}
function Qo(e) {
  return e ? /* @__PURE__ */ v1(e) ? ae({}, e) : fn(e) ? ae({}, e[Sn] || e) : e : null;
}
function yt(e, t, s = !1, i = !1) {
  const { props: n, ref: o, patchFlag: a, children: r, transition: l } = e, H = t ? Lo(n || {}, t) : n, c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: H,
    key: H && wn(H),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      s && o ? S(o) ? o.concat(ds(t)) : [o, ds(t)] : ds(t)
    ) : o,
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
    patchFlag: t && e.type !== se ? a === -1 ? 16 : a | 16 : a,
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
    ssContent: e.ssContent && yt(e.ssContent),
    ssFallback: e.ssFallback && yt(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return l && i && At(
    c,
    l.clone(c)
  ), c;
}
function Qn(e = " ", t = 0) {
  return me(Ss, null, e, t);
}
function $s(e = "", t = !1) {
  return t ? (q(), l1(Fe, null, e)) : me(Fe, null, e);
}
function Ce(e) {
  return e == null || typeof e == "boolean" ? me(Fe) : S(e) ? me(
    se,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : $t(e) ? Ue(e) : me(Ss, null, String(e));
}
function Ue(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : yt(e);
}
function ps(e, t) {
  let s = 0;
  const { shapeFlag: i } = e;
  if (t == null)
    t = null;
  else if (S(t))
    s = 16;
  else if (typeof t == "object")
    if (i & 65) {
      const n = t.default;
      n && (n._c && (n._d = !1), ps(e, n()), n._c && (n._d = !0));
      return;
    } else {
      s = 32;
      const n = t._;
      !n && !fn(t) ? t._ctx = ve : n === 3 && ve && (ve.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (A(t)) {
    if (i & 65) {
      ps(e, { default: t });
      return;
    }
    t = { default: t, _ctx: ve }, s = 32;
  } else
    t = String(t), i & 64 ? (s = 16, t = [Qn(t)]) : s = 8;
  e.children = t, e.shapeFlag |= s;
}
function Lo(...e) {
  const t = {};
  for (let s = 0; s < e.length; s++) {
    const i = e[s];
    for (const n in i)
      if (n === "class")
        t.class !== i.class && (t.class = Gt([t.class, i.class]));
      else if (n === "style")
        t.style = Ut([t.style, i.style]);
      else if (gs(n)) {
        const o = t[n], a = i[n];
        a && o !== a && !(S(o) && o.includes(a)) ? t[n] = o ? [].concat(o, a) : a : a == null && o == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !vs(n) && (t[n] = a);
      } else n !== "" && (t[n] = i[n]);
  }
  return t;
}
function Pe(e, t, s, i = null) {
  Re(e, t, 7, [
    s,
    i
  ]);
}
const Ro = /* @__PURE__ */ dn();
let Ln = 0;
function Fo() {
  return Ln;
}
function So(e, t, s) {
  const i = e.type, n = (t ? t.appContext : e.appContext) || Ro, o = {
    uid: Ln++,
    vnode: e,
    type: i,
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
    scope: new Zn(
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
    propsOptions: pn(i, n),
    emitsOptions: cn(i, n),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: G,
    // inheritAttrs
    inheritAttrs: i.inheritAttrs,
    // state
    ctx: G,
    data: G,
    props: G,
    attrs: G,
    slots: G,
    refs: G,
    setupState: G,
    setupContext: null,
    // suspense related
    suspense: s,
    suspenseId: s ? s.pendingId : 0,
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
  return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = ro.bind(null, o), e.ce && e.ce(o), o;
}
let pe = null;
const Oo = () => pe || ve;
let ks, Kt;
{
  const e = ys(), t = (s, i) => {
    let n;
    return (n = e[s]) || (n = e[s] = []), n.push(i), (o) => {
      n.length > 1 ? n.forEach((a) => a(o)) : n[0](o);
    };
  };
  ks = t(
    "__VUE_INSTANCE_SETTERS__",
    (s) => pe = s
  ), Kt = t(
    "__VUE_SSR_SETTERS__",
    (s) => jt = s
  );
}
const Xt = (e) => {
  const t = pe;
  return ks(e), e.scope.on(), () => {
    e.scope.off(), ks(t);
  };
}, Z1 = () => {
  pe && pe.scope.off(), ks(null);
};
function Rn(e) {
  return e.vnode.shapeFlag & 4;
}
let jt = !1;
function Mo(e, t = !1, s = !1) {
  t && Kt(t);
  const { props: i, children: n } = e.vnode, o = Rn(e);
  uo(e, i, o, t), ko(e, n, s || t);
  const a = o ? Po(e, t) : void 0;
  return t && Kt(!1), a;
}
function Po(e, t) {
  const s = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Y0);
  const { setup: i } = s;
  if (i) {
    Ee();
    const n = e.setupContext = i.length > 1 ? To(e) : null, o = Xt(e), a = Jt(
      i,
      e,
      0,
      [
        e.props,
        n
      ]
    ), r = bi(a);
    if (Ve(), o(), (r || e.sp) && !Ct(e) && on(e), r) {
      if (a.then(Z1, Z1), t)
        return a.then((l) => {
          Kt(!0);
          try {
            ei(e, l, t);
          } finally {
            Kt(!1);
          }
        }).catch((l) => {
          Qs(l, e, 0, void 0, !0), e.ssrRender = (H, c) => c("<!---->");
        });
      e.asyncDep = a;
    } else
      ei(e, a);
  } else
    Fn(e);
}
function ei(e, t, s) {
  A(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : K(t) && (e.setupState = ji(t)), Fn(e);
}
function Fn(e, t, s) {
  const i = e.type;
  e.render || (e.render = i.render || We);
  {
    const n = Xt(e);
    Ee();
    try {
      Z0(e);
    } finally {
      Ve(), n();
    }
  }
}
const Sn = /* @__PURE__ */ Symbol(), Ao = {
  get(e, t) {
    return ce(e, "get", ""), t === Sn ? e : e[t];
  }
};
function To(e) {
  const t = (s) => {
    e.exposed = s || {};
  };
  return {
    attrs: new Proxy(e.attrs, Ao),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Os(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(ji(k0(e.exposed)), {
    get(t, s) {
      if (s in t)
        return t[s];
      if (s in Dt)
        return Dt[s](e);
    },
    has(t, s) {
      return s in t || s in Dt;
    }
  })) : e.proxy;
}
function Co(e) {
  return A(e) && "__vccOpts" in e;
}
const oe = (e, t) => /* @__PURE__ */ y0(e, t, jt);
function Do(e, t, s) {
  try {
    hs(-1);
    const i = arguments.length;
    return i === 2 ? K(t) && !S(t) ? $t(t) ? me(e, null, [t]) : me(e, t) : me(e, null, t) : (i > 3 ? s = Array.prototype.slice.call(arguments, 2) : i === 3 && $t(s) && (s = [s]), me(e, t, s));
  } finally {
    hs(1);
  }
}
const Wo = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let d1;
const ti = typeof window < "u" && window.trustedTypes;
if (ti)
  try {
    d1 = /* @__PURE__ */ ti.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const On = d1 ? (e) => d1.createHTML(e) : (e) => e, qo = "http://www.w3.org/2000/svg", Eo = "http://www.w3.org/1998/Math/MathML", je = typeof document < "u" ? document : null, si = je && /* @__PURE__ */ je.createElement("template"), Vo = {
  insert: (e, t, s) => {
    t.insertBefore(e, s || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, s, i) => {
    const n = t === "svg" ? je.createElementNS(qo, e) : t === "mathml" ? je.createElementNS(Eo, e) : s ? je.createElement(e, { is: s }) : je.createElement(e);
    return e === "select" && i && i.multiple != null && n.setAttribute("multiple", i.multiple), n;
  },
  createText: (e) => je.createTextNode(e),
  createComment: (e) => je.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => je.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, s, i, n, o) {
    const a = s ? s.previousSibling : t.lastChild;
    if (n && (n === o || n.nextSibling))
      for (; t.insertBefore(n.cloneNode(!0), s), !(n === o || !(n = n.nextSibling)); )
        ;
    else {
      si.innerHTML = On(
        i === "svg" ? `<svg>${e}</svg>` : i === "mathml" ? `<math>${e}</math>` : e
      );
      const r = si.content;
      if (i === "svg" || i === "mathml") {
        const l = r.firstChild;
        for (; l.firstChild; )
          r.appendChild(l.firstChild);
        r.removeChild(l);
      }
      t.insertBefore(r, s);
    }
    return [
      // first
      a ? a.nextSibling : t.firstChild,
      // last
      s ? s.previousSibling : t.lastChild
    ];
  }
}, No = /* @__PURE__ */ Symbol("_vtc");
function Io(e, t, s) {
  const i = e[No];
  i && (t = (t ? [t, ...i] : [...i]).join(" ")), t == null ? e.removeAttribute("class") : s ? e.setAttribute("class", t) : e.className = t;
}
const ii = /* @__PURE__ */ Symbol("_vod"), $o = /* @__PURE__ */ Symbol("_vsh"), Ko = /* @__PURE__ */ Symbol(""), jo = /(?:^|;)\s*display\s*:/;
function Uo(e, t, s) {
  const i = e.style, n = ie(s);
  let o = !1;
  if (s && !n) {
    if (t)
      if (ie(t))
        for (const a of t.split(";")) {
          const r = a.slice(0, a.indexOf(":")).trim();
          s[r] == null && St(i, r, "");
        }
      else
        for (const a in t)
          s[a] == null && St(i, a, "");
    for (const a in s) {
      a === "display" && (o = !0);
      const r = s[a];
      r != null ? Jo(
        e,
        a,
        !ie(t) && t ? t[a] : void 0,
        r
      ) || St(i, a, r) : St(i, a, "");
    }
  } else if (n) {
    if (t !== s) {
      const a = i[Ko];
      a && (s += ";" + a), i.cssText = s, o = jo.test(s);
    }
  } else t && e.removeAttribute("style");
  ii in e && ((!n || t !== s) && (e[ii] = o ? i.display : ""), e[$o] && (i.display = "none"));
}
const os = /\s*!important$/;
function St(e, t, s) {
  if (S(s))
    s.forEach((i) => St(e, t, i));
  else if (s == null && (s = ""), t.startsWith("--"))
    os.test(s) ? e.setProperty(t, s.replace(os, ""), "important") : e.setProperty(t, s);
  else {
    const i = Go(e, t);
    os.test(s) ? e.setProperty(
      ot(i),
      s.replace(os, ""),
      "important"
    ) : e[i] = s;
  }
}
const ni = ["Webkit", "Moz", "ms"], Ks = {};
function Go(e, t) {
  const s = Ks[t];
  if (s)
    return s;
  let i = Qe(t);
  if (i !== "filter" && i in e)
    return Ks[t] = i;
  i = Qi(i);
  for (let n = 0; n < ni.length; n++) {
    const o = ni[n] + i;
    if (o in e)
      return Ks[t] = o;
  }
  return t;
}
function Jo(e, t, s, i) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ie(i) && s === i;
}
const oi = "http://www.w3.org/1999/xlink";
function ai(e, t, s, i, n, o = Jn(t)) {
  i && t.startsWith("xlink:") ? s == null ? e.removeAttributeNS(oi, t.slice(6, t.length)) : e.setAttributeNS(oi, t, s) : s == null || o && !Ri(s) ? e.removeAttribute(t) : e.setAttribute(
    t,
    o ? "" : qe(s) ? String(s) : s
  );
}
function ri(e, t, s, i, n) {
  if (t === "innerHTML" || t === "textContent") {
    s != null && (e[t] = t === "innerHTML" ? On(s) : s);
    return;
  }
  const o = e.tagName;
  if (t === "value" && o !== "PROGRESS" && // custom elements may use _value internally
  !o.includes("-")) {
    const r = o === "OPTION" ? e.getAttribute("value") || "" : e.value, l = s == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(s);
    (r !== l || !("_value" in e)) && (e.value = l), s == null && e.removeAttribute(t), e._value = s;
    return;
  }
  let a = !1;
  if (s === "" || s == null) {
    const r = typeof e[t];
    r === "boolean" ? s = Ri(s) : s == null && r === "string" ? (s = "", a = !0) : r === "number" && (s = 0, a = !0);
  }
  try {
    e[t] = s;
  } catch {
  }
  a && e.removeAttribute(n || t);
}
function vt(e, t, s, i) {
  e.addEventListener(t, s, i);
}
function Xo(e, t, s, i) {
  e.removeEventListener(t, s, i);
}
const li = /* @__PURE__ */ Symbol("_vei");
function Yo(e, t, s, i, n = null) {
  const o = e[li] || (e[li] = {}), a = o[t];
  if (i && a)
    a.value = i;
  else {
    const [r, l] = ta(t);
    if (i) {
      const H = o[t] = na(
        i,
        n
      );
      vt(e, r, H, l);
    } else a && (Xo(e, r, a, l), o[t] = void 0);
  }
}
const Zo = /(Once|Passive|Capture)$/, ea = /^on:?(?:Once|Passive|Capture)$/;
function ta(e) {
  let t, s;
  for (; (s = e.match(Zo)) && !ea.test(e); )
    t || (t = {}), e = e.slice(0, e.length - s[1].length), t[s[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : ot(e.slice(2)), t];
}
let js = 0;
const sa = /* @__PURE__ */ Promise.resolve(), ia = () => js || (sa.then(() => js = 0), js = Date.now());
function na(e, t) {
  const s = (i) => {
    if (!i._vts)
      i._vts = Date.now();
    else if (i._vts <= s.attached)
      return;
    const n = s.value;
    if (S(n)) {
      const o = i.stopImmediatePropagation;
      i.stopImmediatePropagation = () => {
        o.call(i), i._stopped = !0;
      };
      const a = n.slice(), r = [i];
      for (let l = 0; l < a.length && !i._stopped; l++) {
        const H = a[l];
        H && Re(
          H,
          t,
          5,
          r
        );
      }
    } else
      Re(
        n,
        t,
        5,
        [i]
      );
  };
  return s.value = e, s.attached = ia(), s;
}
const di = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, oa = (e, t, s, i, n, o) => {
  const a = n === "svg";
  t === "class" ? Io(e, i, a) : t === "style" ? Uo(e, s, i) : gs(t) ? vs(t) || Yo(e, t, s, i, o) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : aa(e, t, i, a)) ? (ri(e, t, i), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && ai(e, t, i, a, o, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (ra(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ie(i))) ? ri(e, Qe(t), i, o, t) : (t === "true-value" ? e._trueValue = i : t === "false-value" && (e._falseValue = i), ai(e, t, i, a));
};
function aa(e, t, s, i) {
  if (i)
    return !!(t === "innerHTML" || t === "textContent" || t in e && di(t) && A(s));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const n = e.tagName;
    if (n === "IMG" || n === "VIDEO" || n === "CANVAS" || n === "SOURCE")
      return !1;
  }
  return di(t) && ie(s) ? !1 : t in e;
}
function ra(e, t) {
  const s = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!s)
    return !1;
  const i = Qe(t);
  return Array.isArray(s) ? s.some((n) => Qe(n) === i) : Object.keys(s).some((n) => Qe(n) === i);
}
const ci = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return S(t) ? (s) => ls(t, s) : t;
};
function la(e) {
  e.target.composing = !0;
}
function mi(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const as = /* @__PURE__ */ Symbol("_assign"), rs = /* @__PURE__ */ Symbol("_initialValue");
function Us(e, t, s) {
  return t && (e = e.trim()), s && (e = u1(e)), e;
}
const da = {
  created(e, { modifiers: { lazy: t, trim: s, number: i } }, n) {
    e.parentNode && (e.type === "text" ? e[rs] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[rs] = e.defaultValue.replace(/\r\n?/g, `
`))), e[as] = ci(n);
    const o = i || n.props && n.props.type === "number";
    vt(e, t ? "change" : "input", (a) => {
      a.target.composing || e[as](Us(e.value, s, o));
    }), (s || o) && vt(e, "change", () => {
      e.value = Us(e.value, s, o);
    }), t || (vt(e, "compositionstart", la), vt(e, "compositionend", mi), vt(e, "change", mi));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: s, number: i } }) {
    const n = t ?? "", o = e[rs];
    delete e[rs], o !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== o ? e[as](Us(e.value, s, i)) : e.value = n;
  },
  beforeUpdate(e, { value: t, oldValue: s, modifiers: { lazy: i, trim: n, number: o } }, a) {
    if (e[as] = ci(a), e.composing) return;
    const r = (o || e.type === "number") && !/^0\d/.test(e.value) ? u1(e.value) : e.value, l = t ?? "";
    if (r === l)
      return;
    const H = e.getRootNode();
    (H instanceof Document || H instanceof ShadowRoot) && H.activeElement === e && e.type !== "range" && (i && t === s || n && e.value.trim() === l) || (e.value = l);
  }
}, ca = ["ctrl", "shift", "alt", "meta"], ma = {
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
  exact: (e, t) => ca.some((s) => e[`${s}Key`] && !t.includes(s))
}, Hi = (e, t) => {
  if (!e) return e;
  const s = e._withMods || (e._withMods = {}), i = t.join(".");
  return s[i] || (s[i] = ((n, ...o) => {
    for (let a = 0; a < t.length; a++) {
      const r = ma[t[a]];
      if (r && r(n, t)) return;
    }
    return e(n, ...o);
  }));
}, Ha = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, zi = (e, t) => {
  const s = e._withKeys || (e._withKeys = {}), i = t.join(".");
  return s[i] || (s[i] = ((n) => {
    if (!("key" in n))
      return;
    const o = ot(n.key);
    if (t.some(
      (a) => a === o || Ha[a] === o
    ))
      return e(n);
  }));
}, za = /* @__PURE__ */ ae({ patchProp: oa }, Vo);
let ui;
function ua() {
  return ui || (ui = go(za));
}
const fa = ((...e) => {
  const t = ua().createApp(...e), { mount: s } = t;
  return t.mount = (i) => {
    const n = pa(i);
    if (!n) return;
    const o = t._component;
    !A(o) && !o.render && !o.template && (o.template = n.innerHTML), n.nodeType === 1 && (n.textContent = "");
    const a = s(n, !1, ha(n));
    return n instanceof Element && (n.removeAttribute("v-cloak"), n.setAttribute("data-v-app", "")), a;
  }, t;
});
function ha(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function pa(e) {
  return ie(e) ? document.querySelector(e) : e;
}
const ka = ':host{--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--accent-ink: #1a1203;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;--sans: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;--mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;display:block;color:var(--fg);font:11px/1.35 var(--sans)}@media(prefers-color-scheme:dark){:host{--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--accent-ink: #1a1203;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}}:host([theme="light"]){--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;color-scheme:light}:host([theme="dark"]){--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}*{box-sizing:border-box}button,select,input{font:inherit;color:inherit}.lbl{font-size:10px;color:var(--muted);letter-spacing:.02em}:focus-visible{outline:2px solid var(--mod);outline-offset:1px}.scroller{overflow-x:auto}.device{background:var(--device);border:1px solid var(--line);border-radius:4px;overflow:hidden;min-width:1160px}.titlebar{display:flex;align-items:center;gap:10px;padding:5px 10px;background:var(--panel);border-bottom:1px solid var(--line)}.titlebar h1{font-size:12px;font-weight:700;margin:0;letter-spacing:.02em}.titlebar .sp{flex:1}.pill{border:1px solid var(--line);background:var(--inset);border-radius:3px;padding:2px 7px;cursor:pointer}.pill:disabled{opacity:.4;cursor:default}.pill[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}.onoff{width:10px;height:10px;border-radius:50%;background:var(--accent);display:inline-block}.voicedots{display:inline-flex;gap:3px}.voicedots i{width:6px;height:6px;border-radius:1px;background:var(--inset);border:1px solid var(--line)}.voicedots i.on{background:var(--accent);border-color:var(--accent)}.editor{display:grid;grid-template-columns:310px 210px minmax(0,1fr);gap:1px;background:var(--line)}.sec{background:var(--device);padding:10px 12px;display:flex;flex-direction:column;gap:10px;min-width:0}.sec h2{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin:0;font-weight:600;display:flex;justify-content:space-between;gap:8px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}.row.spread{justify-content:space-between}.banks{display:flex;flex-direction:column;gap:4px}.bank{display:grid;grid-template-columns:62px repeat(8,minmax(0,1fr));gap:2px;align-items:center}.bank .bl{font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}.eb{height:22px;border:1px solid var(--line);background:var(--inset);border-radius:2px;cursor:pointer;font-family:var(--mono);font-size:10px;padding:0}.eb:hover{border-color:var(--muted)}.eb[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:600}.engname{background:var(--inset);border-radius:3px;padding:6px 8px}.engname b{font-size:13px}.knob{display:flex;flex-direction:column;align-items:center;gap:2px;width:62px;-webkit-user-select:none;user-select:none}.knob .dial{cursor:ns-resize;touch-action:none;border-radius:50%}.knob .dial:focus-visible{outline-offset:-2px}.knob .kval{cursor:text}.knob .kedit{width:64px;border:1px solid var(--mod);color:var(--fg);outline:none;-webkit-user-select:text;user-select:text}.knob.big{width:86px}.knob.off{opacity:.35}.knob.off .dial,.knob.off .kval{cursor:default}.knob svg{display:block;overflow:visible}.knob .kname{font-size:10px;font-weight:600;text-align:center}.knob .ksub{font-size:9px;color:var(--muted);text-align:center;min-height:2.4em;line-height:1.2}.knob .kval{font-family:var(--mono);font-size:10px;background:var(--inset);border-radius:2px;padding:0 4px;min-width:40px;text-align:center;white-space:nowrap}.trk{fill:none;stroke:var(--knob-track);stroke-linecap:round}.val{fill:none;stroke:var(--accent);stroke-linecap:round}.modarc{fill:none;stroke:var(--mod);stroke-linecap:round;opacity:.85}.cap{fill:var(--panel);stroke:var(--line)}.ptr{stroke:var(--fg);stroke-width:2;stroke-linecap:round}.seg{display:inline-flex;border:1px solid var(--line);border-radius:3px;overflow:hidden}.seg button{border:0;background:var(--inset);padding:3px 7px;cursor:pointer;border-right:1px solid var(--line)}.seg button:last-child{border-right:0}.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);font-weight:600}.field{display:flex;flex-direction:column;gap:3px;align-items:flex-start}.stepper{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:3px;background:var(--inset)}.stepper button{border:0;background:transparent;width:20px;cursor:pointer}.stepper button:disabled{opacity:.35;cursor:default}.stepper span{min-width:34px;text-align:center;font-family:var(--mono)}.tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:-2px 0 0}.tabs button{border:1px solid var(--line);border-bottom:0;background:var(--inset);padding:4px 10px;border-radius:3px 3px 0 0;cursor:pointer;font-weight:600}.tabs button[aria-selected=true]{background:var(--panel);color:var(--fg);box-shadow:inset 0 2px 0 var(--accent)}.tabbody{background:var(--panel);border:1px solid var(--line);border-top:0;padding:10px;border-radius:0 0 3px 3px;min-width:0}.mxwrap{overflow-x:auto}table.mx{border-collapse:separate;border-spacing:2px}.mx th{font-weight:600;font-size:10px;padding:2px 4px;white-space:nowrap}.mx thead th{color:var(--muted);text-align:center}.mx thead th.grp{font-size:9px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid var(--line)}.mx tbody th{text-align:left;min-width:96px}.mx tbody th .sub{display:block;font-weight:400;font-size:9px;color:var(--muted)}.cell{width:44px;height:22px;background:var(--inset);border-radius:2px;position:relative;cursor:ns-resize;touch-action:none;-webkit-user-select:none;user-select:none;font-family:var(--mono);font-size:9.5px;text-align:center;line-height:22px;overflow:hidden}.cell .f{position:absolute;top:3px;bottom:3px;border-radius:1px}.cell .f.p{left:50%;background:var(--mod)}.cell .f.n{right:50%;background:var(--neg)}.cell .t{position:relative;color:var(--fg)}.cell.zero .t{color:transparent}.cell:hover,.cell.dragging{outline:1px solid var(--muted)}.cell .cedit{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;border:1px solid var(--mod);background:var(--panel);color:var(--fg);font:inherit;text-align:center;padding:0;outline:none}.cell.on .t{font-weight:600}.mxfoot{display:flex;gap:14px;align-items:flex-start;margin-top:10px}.modgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:8px}.mcard{background:var(--device);border:1px solid var(--line);border-radius:3px;padding:8px;display:flex;flex-direction:column;gap:6px}.mcard header{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:700;font-size:11px}.mcard header .row{gap:4px;align-items:center}.mcard svg.plot{width:100%;height:64px;background:var(--inset);border-radius:2px;display:block}.plot .curve{fill:none;stroke:var(--mod);stroke-width:1.6}.plot .area{fill:var(--mod);opacity:.15}.plot .mid{stroke:var(--line);stroke-dasharray:2 3}.mcard .row{gap:2px;justify-content:space-between;flex-wrap:nowrap}.mcard .knob{width:48px}select{background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:2px 4px}.num{width:52px;background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:1px 4px;font-family:var(--mono)}.internals{display:flex;flex-direction:column;gap:12px}.slots{display:flex;gap:10px;flex-wrap:wrap}.slot{display:inline-flex;align-items:center;gap:4px}.slotname,.badge{font-family:var(--mono);font-size:10px;font-weight:700;color:var(--accent-ink);background:var(--mod);border-radius:2px;padding:0 4px}.igrid{display:grid;grid-template-columns:repeat(6,74px);gap:12px 8px}.icell{position:relative;display:flex;justify-content:center}.icell .badge{position:absolute;top:0;right:2px}.icell .knob .kname{min-height:2.6em;line-height:1.25}tr.off th,tr.off .cell{opacity:.35}.info{font-size:11px;line-height:1.4;color:var(--fg);background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:6px 8px;height:7.6em;overflow-y:auto}.info b{font-weight:600;margin-right:2px}.info .hint{color:var(--muted)}.sec>.info{flex:1 1 auto;height:auto;min-height:7.6em}.info .inactive{display:block;margin-top:3px;color:var(--muted);font-style:italic}.engname{display:flex;align-items:center;gap:6px}.infoicon{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:50%;border:1px solid var(--muted);color:var(--muted);font:italic 600 10px/1 Georgia,serif;cursor:help;flex:none}.infoicon:hover,.infoicon:focus-visible{color:var(--accent);border-color:var(--accent);outline:none}.device{min-width:0}.editor.lxr{grid-template-columns:250px minmax(0,1fr)}.voices{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px}.voices .eb{font-family:var(--sans);font-size:10px;height:26px}.sec.panel{gap:10px}.panelrow{display:grid;grid-template-columns:18px minmax(0,1fr);gap:6px}.rowtitle{writing-mode:vertical-rl;transform:rotate(180deg);text-align:center;font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);border-left:1px solid var(--line);padding:0 2px}.cards{display:flex;gap:6px;align-items:stretch}.card{flex:1 1 0;background:var(--panel);border:1px solid var(--line);border-radius:3px;padding:6px 10px 8px;display:flex;flex-direction:column;gap:6px}.card h3{margin:0;font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);font-weight:600;padding-bottom:4px;border-bottom:1px solid var(--line)}.controls{display:flex;gap:6px;align-items:flex-start;justify-content:space-between}.controls .divider{align-self:stretch;width:1px;background:var(--line);margin:0 2px}.ctl{display:flex;flex-direction:column;align-items:center;gap:3px;width:58px;flex:none}.ctl .visual{height:40px;width:100%;display:flex;align-items:center;justify-content:center}.ctl .kname{font-size:10px;font-weight:600;text-align:center;white-space:nowrap}.knob.ctl{width:58px}.choice select{width:100%;height:22px;font-size:10px}.choice .seg button{padding:3px 5px;font-size:10px}.globals{justify-content:space-around}', Ba = {
  1e3: { unit: "Hz", values: ["8.18 Hz", "8.66 Hz", "9.18 Hz", "9.72 Hz", "10.3 Hz", "10.9 Hz", "11.6 Hz", "12.2 Hz", "13.0 Hz", "13.8 Hz", "14.6 Hz", "15.4 Hz", "16.4 Hz", "17.3 Hz", "18.4 Hz", "19.4 Hz", "20.6 Hz", "21.8 Hz", "23.1 Hz", "24.5 Hz", "26.0 Hz", "27.5 Hz", "29.1 Hz", "30.9 Hz", "32.7 Hz", "34.6 Hz", "36.7 Hz", "38.9 Hz", "41.2 Hz", "43.7 Hz", "46.2 Hz", "49.0 Hz", "51.9 Hz", "55.0 Hz", "58.3 Hz", "61.7 Hz", "65.4 Hz", "69.3 Hz", "73.4 Hz", "77.8 Hz", "82.4 Hz", "87.3 Hz", "92.5 Hz", "98.0 Hz", "104 Hz", "110 Hz", "117 Hz", "123 Hz", "131 Hz", "139 Hz", "147 Hz", "156 Hz", "165 Hz", "175 Hz", "185 Hz", "196 Hz", "208 Hz", "220 Hz", "233 Hz", "247 Hz", "262 Hz", "277 Hz", "294 Hz", "311 Hz", "330 Hz", "349 Hz", "370 Hz", "392 Hz", "415 Hz", "440 Hz", "466 Hz", "494 Hz", "523 Hz", "554 Hz", "587 Hz", "622 Hz", "659 Hz", "698 Hz", "740 Hz", "784 Hz", "831 Hz", "880 Hz", "932 Hz", "988 Hz", "1.05 kHz", "1.11 kHz", "1.17 kHz", "1.24 kHz", "1.32 kHz", "1.40 kHz", "1.48 kHz", "1.57 kHz", "1.66 kHz", "1.76 kHz", "1.86 kHz", "1.98 kHz", "2.09 kHz", "2.22 kHz", "2.35 kHz", "2.49 kHz", "2.64 kHz", "2.79 kHz", "2.96 kHz", "3.14 kHz", "3.32 kHz", "3.52 kHz", "3.73 kHz", "3.95 kHz", "4.19 kHz", "4.43 kHz", "4.70 kHz", "4.98 kHz", "5.27 kHz", "5.59 kHz", "5.92 kHz", "6.27 kHz", "6.64 kHz", "7.04 kHz", "7.46 kHz", "7.90 kHz", "8.37 kHz", "8.87 kHz", "9.40 kHz", "9.96 kHz", "10.5 kHz", "11.2 kHz", "11.8 kHz", "12.5 kHz"] },
  1001: { unit: "ct", values: ["−52.3 ct", "−51.4 ct", "−50.6 ct", "−49.7 ct", "−48.9 ct", "−48.1 ct", "−47.2 ct", "−46.4 ct", "−45.6 ct", "−44.8 ct", "−43.9 ct", "−43.1 ct", "−42.3 ct", "−41.4 ct", "−40.6 ct", "−39.8 ct", "−38.9 ct", "−38.1 ct", "−37.3 ct", "−36.5 ct", "−35.6 ct", "−34.8 ct", "−34.0 ct", "−33.1 ct", "−32.3 ct", "−31.5 ct", "−30.7 ct", "−29.8 ct", "−29.0 ct", "−28.2 ct", "−27.4 ct", "−26.5 ct", "−25.7 ct", "−24.9 ct", "−24.1 ct", "−23.3 ct", "−22.4 ct", "−21.6 ct", "−20.8 ct", "−20.0 ct", "−19.2 ct", "−18.3 ct", "−17.5 ct", "−16.7 ct", "−15.9 ct", "−15.1 ct", "−14.2 ct", "−13.4 ct", "−12.6 ct", "−11.8 ct", "−11.0 ct", "−10.2 ct", "−9.3 ct", "−8.5 ct", "−7.7 ct", "−6.9 ct", "−6.1 ct", "−5.3 ct", "−4.5 ct", "−3.7 ct", "−2.8 ct", "−2.0 ct", "−1.2 ct", "−0.4 ct", "+0.4 ct", "+1.2 ct", "+2.0 ct", "+2.8 ct", "+3.6 ct", "+4.5 ct", "+5.3 ct", "+6.1 ct", "+6.9 ct", "+7.7 ct", "+8.5 ct", "+9.3 ct", "+10.1 ct", "+10.9 ct", "+11.7 ct", "+12.5 ct", "+13.3 ct", "+14.1 ct", "+14.9 ct", "+15.7 ct", "+16.5 ct", "+17.3 ct", "+18.1 ct", "+18.9 ct", "+19.7 ct", "+20.5 ct", "+21.3 ct", "+22.1 ct", "+22.9 ct", "+23.7 ct", "+24.5 ct", "+25.3 ct", "+26.1 ct", "+26.9 ct", "+27.7 ct", "+28.5 ct", "+29.3 ct", "+30.1 ct", "+30.9 ct", "+31.7 ct", "+32.5 ct", "+33.3 ct", "+34.1 ct", "+34.9 ct", "+35.7 ct", "+36.5 ct", "+37.3 ct", "+38.1 ct", "+38.9 ct", "+39.7 ct", "+40.5 ct", "+41.2 ct", "+42.0 ct", "+42.8 ct", "+43.6 ct", "+44.4 ct", "+45.2 ct", "+46.0 ct", "+46.8 ct", "+47.6 ct", "+48.4 ct", "+49.1 ct", "+49.9 ct", "+50.7 ct"] },
  1003: { unit: "%", values: ["0.0%", "0.4%", "0.8%", "1.2%", "1.6%", "2.0%", "2.4%", "2.8%", "3.1%", "3.5%", "3.9%", "4.3%", "4.7%", "5.1%", "5.5%", "5.9%", "6.3%", "6.7%", "7.1%", "7.5%", "7.9%", "8.3%", "8.7%", "9.1%", "9.4%", "9.8%", "10%", "11%", "11%", "11%", "12%", "12%", "13%", "13%", "13%", "14%", "14%", "15%", "15%", "15%", "16%", "16%", "17%", "17%", "17%", "18%", "18%", "19%", "19%", "19%", "20%", "20%", "20%", "21%", "21%", "22%", "22%", "22%", "23%", "23%", "24%", "24%", "24%", "25%", "25%", "26%", "26%", "26%", "27%", "27%", "28%", "28%", "28%", "29%", "29%", "30%", "30%", "30%", "31%", "31%", "31%", "32%", "32%", "33%", "33%", "33%", "34%", "34%", "35%", "35%", "35%", "36%", "36%", "37%", "37%", "37%", "38%", "38%", "39%", "39%", "39%", "40%", "40%", "41%", "41%", "41%", "42%", "42%", "43%", "43%", "43%", "44%", "44%", "44%", "45%", "45%", "46%", "46%", "46%", "47%", "47%", "48%", "48%", "48%", "49%", "49%", "50%", "50%"] },
  1004: { unit: "ms", values: ["0 ms", "2.9 ms", "4.3 ms", "4.3 ms", "5.8 ms", "7.2 ms", "8.7 ms", "10 ms", "12 ms", "13 ms", "14 ms", "14 ms", "16 ms", "17 ms", "19 ms", "20 ms", "22 ms", "23 ms", "25 ms", "28 ms", "29 ms", "30 ms", "32 ms", "33 ms", "35 ms", "36 ms", "39 ms", "41 ms", "42 ms", "43 ms", "46 ms", "48 ms", "51 ms", "52 ms", "54 ms", "57 ms", "58 ms", "61 ms", "62 ms", "65 ms", "68 ms", "70 ms", "72 ms", "75 ms", "78 ms", "81 ms", "84 ms", "86 ms", "88 ms", "93 ms", "96 ms", "99 ms", "101 ms", "104 ms", "109 ms", "112 ms", "115 ms", "119 ms", "123 ms", "126 ms", "130 ms", "135 ms", "139 ms", "144 ms", "148 ms", "152 ms", "158 ms", "162 ms", "168 ms", "173 ms", "178 ms", "184 ms", "190 ms", "197 ms", "203 ms", "210 ms", "216 ms", "223 ms", "231 ms", "239 ms", "246 ms", "255 ms", "264 ms", "274 ms", "283 ms", "293 ms", "304 ms", "315 ms", "328 ms", "339 ms", "352 ms", "367 ms", "381 ms", "396 ms", "412 ms", "429 ms", "448 ms", "468 ms", "489 ms", "512 ms", "536 ms", "563 ms", "590 ms", "621 ms", "654 ms", "690 ms", "729 ms", "773 ms", "822 ms", "876 ms", "935 ms", "1.00 s", "1.08 s", "1.17 s", "1.27 s", "1.38 s", "1.52 s", "1.69 s", "1.89 s", "2.15 s", "2.48 s", "2.91 s", "3.52 s", "4.44 s", "5.97 s", "9.02 s", "18.2 s", "∞"] },
  1005: { unit: "ms", values: ["1.45 ms", "13.0 ms", "24.6 ms", "36.2 ms", "49.3 ms", "60.9 ms", "73.9 ms", "85.5 ms", "98.6 ms", "112 ms", "125 ms", "139 ms", "152 ms", "167 ms", "181 ms", "196 ms", "210 ms", "225 ms", "241 ms", "257 ms", "273 ms", "289 ms", "304 ms", "322 ms", "339 ms", "357 ms", "374 ms", "393 ms", "412 ms", "431 ms", "449 ms", "470 ms", "490 ms", "510 ms", "531 ms", "552 ms", "574 ms", "597 ms", "621 ms", "644 ms", "668 ms", "693 ms", "718 ms", "744 ms", "770 ms", "797 ms", "825 ms", "853 ms", "882 ms", "912 ms", "942 ms", "974 ms", "1.01 s", "1.04 s", "1.07 s", "1.11 s", "1.14 s", "1.18 s", "1.22 s", "1.26 s", "1.30 s", "1.34 s", "1.38 s", "1.43 s", "1.47 s", "1.52 s", "1.57 s", "1.62 s", "1.67 s", "1.73 s", "1.78 s", "1.84 s", "1.90 s", "1.96 s", "2.03 s", "2.09 s", "2.16 s", "2.23 s", "2.31 s", "2.39 s", "2.47 s", "2.55 s", "2.64 s", "2.73 s", "2.83 s", "2.93 s", "3.04 s", "3.15 s", "3.27 s", "3.40 s", "3.53 s", "3.67 s", "3.81 s", "3.97 s", "4.13 s", "4.30 s", "4.49 s", "4.69 s", "4.90 s", "5.13 s", "5.37 s", "5.63 s", "5.91 s", "6.22 s", "6.55 s", "6.92 s", "7.32 s", "7.75 s", "8.24 s", "8.78 s", "9.38 s", "10.1 s", "10.8 s", "11.7 s", "12.7 s", "13.9 s", "15.3 s", "17.0 s", "19.0 s", "21.6 s", "24.8 s", "29.2 s", "35.4 s", "44.6 s", "59.9 s", "90.6 s", "183 s", "∞"] },
  1006: { unit: "%", values: ["−100%", "−98%", "−97%", "−95%", "−94%", "−92%", "−91%", "−89%", "−87%", "−86%", "−84%", "−83%", "−81%", "−79%", "−78%", "−76%", "−75%", "−73%", "−72%", "−70%", "−68%", "−67%", "−65%", "−64%", "−62%", "−61%", "−59%", "−57%", "−56%", "−54%", "−53%", "−51%", "−50%", "−48%", "−46%", "−45%", "−43%", "−42%", "−40%", "−39%", "−37%", "−35%", "−34%", "−32%", "−31%", "−29%", "−28%", "−26%", "−24%", "−23%", "−21%", "−20%", "−18%", "−17%", "−15%", "−13%", "−12%", "−10%", "−9%", "−7%", "−6%", "−4%", "−2%", "−1%", "+1%", "+2%", "+4%", "+6%", "+7%", "+9%", "+10%", "+12%", "+13%", "+15%", "+17%", "+18%", "+20%", "+21%", "+23%", "+24%", "+26%", "+28%", "+29%", "+31%", "+32%", "+34%", "+35%", "+37%", "+39%", "+40%", "+42%", "+43%", "+45%", "+46%", "+48%", "+50%", "+51%", "+53%", "+54%", "+56%", "+57%", "+59%", "+61%", "+62%", "+64%", "+65%", "+67%", "+68%", "+70%", "+72%", "+73%", "+75%", "+76%", "+78%", "+79%", "+81%", "+83%", "+84%", "+86%", "+87%", "+89%", "+91%", "+92%", "+94%", "+95%", "+97%", "+98%", "+100%"] },
  1007: { unit: "ms", values: ["1.45 ms", "2.90 ms", "4.35 ms", "4.35 ms", "5.80 ms", "7.25 ms", "8.70 ms", "10.1 ms", "11.6 ms", "13.0 ms", "14.5 ms", "14.5 ms", "15.9 ms", "17.4 ms", "18.8 ms", "20.3 ms", "21.7 ms", "23.2 ms", "24.6 ms", "27.5 ms", "29.0 ms", "30.4 ms", "31.9 ms", "33.3 ms", "34.8 ms", "36.2 ms", "39.1 ms", "40.6 ms", "42.0 ms", "43.5 ms", "46.4 ms", "47.8 ms", "50.7 ms", "52.2 ms", "53.6 ms", "56.5 ms", "58.0 ms", "60.9 ms", "62.3 ms", "65.2 ms", "68.1 ms", "69.6 ms", "72.5 ms", "75.4 ms", "78.3 ms", "81.2 ms", "84.1 ms", "85.5 ms", "88.4 ms", "92.8 ms", "95.7 ms", "98.6 ms", "101 ms", "104 ms", "109 ms", "112 ms", "115 ms", "119 ms", "123 ms", "126 ms", "130 ms", "135 ms", "139 ms", "144 ms", "148 ms", "152 ms", "158 ms", "162 ms", "168 ms", "173 ms", "178 ms", "184 ms", "190 ms", "197 ms", "203 ms", "210 ms", "216 ms", "223 ms", "231 ms", "239 ms", "246 ms", "255 ms", "264 ms", "274 ms", "283 ms", "293 ms", "304 ms", "315 ms", "328 ms", "339 ms", "352 ms", "367 ms", "381 ms", "396 ms", "412 ms", "429 ms", "448 ms", "468 ms", "489 ms", "512 ms", "536 ms", "563 ms", "590 ms", "621 ms", "654 ms", "690 ms", "729 ms", "773 ms", "822 ms", "876 ms", "935 ms", "1.00 s", "1.08 s", "1.17 s", "1.27 s", "1.38 s", "1.52 s", "1.69 s", "1.89 s", "2.15 s", "2.48 s", "2.91 s", "3.52 s", "4.44 s", "5.97 s", "9.02 s", "18.2 s", "∞"] },
  1008: { unit: "%", values: ["−100%", "−98%", "−97%", "−95%", "−94%", "−92%", "−91%", "−89%", "−87%", "−86%", "−84%", "−83%", "−81%", "−80%", "−78%", "−76%", "−75%", "−73%", "−72%", "−70%", "−69%", "−67%", "−65%", "−64%", "−62%", "−61%", "−59%", "−57%", "−56%", "−54%", "−53%", "−51%", "−50%", "−48%", "−46%", "−45%", "−43%", "−42%", "−40%", "−39%", "−37%", "−35%", "−34%", "−32%", "−31%", "−29%", "−28%", "−26%", "−24%", "−23%", "−21%", "−20%", "−18%", "−17%", "−15%", "−13%", "−12%", "−10%", "−9%", "−7%", "−6%", "−4%", "−2%", "−1%", "+1%", "+2%", "+4%", "+6%", "+7%", "+9%", "+10%", "+12%", "+13%", "+15%", "+17%", "+18%", "+20%", "+21%", "+23%", "+24%", "+26%", "+28%", "+29%", "+31%", "+32%", "+34%", "+35%", "+37%", "+39%", "+40%", "+42%", "+43%", "+45%", "+46%", "+48%", "+50%", "+51%", "+53%", "+54%", "+56%", "+57%", "+59%", "+61%", "+62%", "+64%", "+65%", "+67%", "+69%", "+70%", "+72%", "+73%", "+75%", "+76%", "+78%", "+80%", "+81%", "+83%", "+84%", "+86%", "+87%", "+89%", "+91%", "+92%", "+94%", "+95%", "+97%", "+98%", "+100%"] },
  1009: { unit: "st", values: ["0.0 st", "+0.0 st", "+0.1 st", "+0.3 st", "+0.5 st", "+0.8 st", "+1.2 st", "+1.6 st", "+2.1 st", "+2.6 st", "+3.1 st", "+3.7 st", "+4.4 st", "+5.0 st", "+5.7 st", "+6.4 st", "+7.1 st", "+7.8 st", "+8.6 st", "+9.4 st", "+10.1 st", "+10.9 st", "+11.7 st", "+12.4 st", "+13.2 st", "+14.0 st", "+14.7 st", "+15.5 st", "+16.2 st", "+17.0 st", "+17.7 st", "+18.5 st", "+19.2 st", "+19.9 st", "+20.6 st", "+21.3 st", "+22.0 st", "+22.7 st", "+23.4 st", "+24.1 st", "+24.7 st", "+25.4 st", "+26.0 st", "+26.7 st", "+27.3 st", "+27.9 st", "+28.5 st", "+29.1 st", "+29.7 st", "+30.3 st", "+30.9 st", "+31.5 st", "+32.0 st", "+32.6 st", "+33.1 st", "+33.7 st", "+34.2 st", "+34.8 st", "+35.3 st", "+35.8 st", "+36.3 st", "+36.8 st", "+37.3 st", "+37.8 st", "+38.3 st", "+38.8 st", "+39.2 st", "+39.7 st", "+40.2 st", "+40.6 st", "+41.1 st", "+41.5 st", "+42.0 st", "+42.4 st", "+42.8 st", "+43.2 st", "+43.7 st", "+44.1 st", "+44.5 st", "+44.9 st", "+45.3 st", "+45.7 st", "+46.1 st", "+46.5 st", "+46.9 st", "+47.3 st", "+47.6 st", "+48.0 st", "+48.4 st", "+48.8 st", "+49.1 st", "+49.5 st", "+49.8 st", "+50.2 st", "+50.5 st", "+50.9 st", "+51.2 st", "+51.6 st", "+51.9 st", "+52.2 st", "+52.6 st", "+52.9 st", "+53.2 st", "+53.6 st", "+53.9 st", "+54.2 st", "+54.5 st", "+54.8 st", "+55.1 st", "+55.4 st", "+55.7 st", "+56.0 st", "+56.3 st", "+56.6 st", "+56.9 st", "+57.2 st", "+57.5 st", "+57.8 st", "+58.1 st", "+58.4 st", "+58.6 st", "+58.9 st", "+59.2 st", "+59.5 st", "+59.7 st", "+60.0 st", "+60.3 st", "+60.5 st"] },
  1011: { unit: "%", values: ["±0%", "±1%", "±2%", "±2%", "±3%", "±4%", "±5%", "±6%", "±6%", "±7%", "±8%", "±9%", "±9%", "±10%", "±11%", "±12%", "±13%", "±13%", "±14%", "±15%", "±16%", "±17%", "±17%", "±18%", "±19%", "±20%", "±20%", "±21%", "±22%", "±23%", "±24%", "±24%", "±25%", "±26%", "±27%", "±28%", "±28%", "±29%", "±30%", "±31%", "±31%", "±32%", "±33%", "±34%", "±35%", "±35%", "±36%", "±37%", "±38%", "±39%", "±39%", "±40%", "±41%", "±42%", "±43%", "±43%", "±44%", "±45%", "±46%", "±46%", "±47%", "±48%", "±49%", "±50%", "±50%", "±51%", "±52%", "±53%", "±54%", "±54%", "±55%", "±56%", "±57%", "±57%", "±58%", "±59%", "±60%", "±61%", "±61%", "±62%", "±63%", "±64%", "±65%", "±65%", "±66%", "±67%", "±68%", "±69%", "±69%", "±70%", "±71%", "±72%", "±72%", "±73%", "±74%", "±75%", "±76%", "±76%", "±77%", "±78%", "±79%", "±80%", "±80%", "±81%", "±82%", "±83%", "±83%", "±84%", "±85%", "±86%", "±87%", "±87%", "±88%", "±89%", "±90%", "±91%", "±91%", "±92%", "±93%", "±94%", "±94%", "±95%", "±96%", "±97%", "±98%", "±98%", "±99%", "±100%"] },
  1013: { unit: "%", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  1014: { unit: "Hz", values: ["8.18 Hz", "8.66 Hz", "9.18 Hz", "9.72 Hz", "10.3 Hz", "10.9 Hz", "11.6 Hz", "12.2 Hz", "13.0 Hz", "13.8 Hz", "14.6 Hz", "15.4 Hz", "16.4 Hz", "17.3 Hz", "18.4 Hz", "19.4 Hz", "20.6 Hz", "21.8 Hz", "23.1 Hz", "24.5 Hz", "26.0 Hz", "27.5 Hz", "29.1 Hz", "30.9 Hz", "32.7 Hz", "34.6 Hz", "36.7 Hz", "38.9 Hz", "41.2 Hz", "43.7 Hz", "46.2 Hz", "49.0 Hz", "51.9 Hz", "55.0 Hz", "58.3 Hz", "61.7 Hz", "65.4 Hz", "69.3 Hz", "73.4 Hz", "77.8 Hz", "82.4 Hz", "87.3 Hz", "92.5 Hz", "98.0 Hz", "104 Hz", "110 Hz", "117 Hz", "123 Hz", "131 Hz", "139 Hz", "147 Hz", "156 Hz", "165 Hz", "175 Hz", "185 Hz", "196 Hz", "208 Hz", "220 Hz", "233 Hz", "247 Hz", "262 Hz", "277 Hz", "294 Hz", "311 Hz", "330 Hz", "349 Hz", "370 Hz", "392 Hz", "415 Hz", "440 Hz", "466 Hz", "494 Hz", "523 Hz", "554 Hz", "587 Hz", "622 Hz", "659 Hz", "698 Hz", "740 Hz", "784 Hz", "831 Hz", "880 Hz", "932 Hz", "988 Hz", "1.05 kHz", "1.11 kHz", "1.17 kHz", "1.24 kHz", "1.32 kHz", "1.40 kHz", "1.48 kHz", "1.57 kHz", "1.66 kHz", "1.76 kHz", "1.86 kHz", "1.98 kHz", "2.09 kHz", "2.22 kHz", "2.35 kHz", "2.49 kHz", "2.64 kHz", "2.79 kHz", "2.96 kHz", "3.14 kHz", "3.32 kHz", "3.52 kHz", "3.73 kHz", "3.95 kHz", "4.19 kHz", "4.43 kHz", "4.70 kHz", "4.98 kHz", "5.27 kHz", "5.59 kHz", "5.92 kHz", "6.27 kHz", "6.64 kHz", "7.04 kHz", "7.46 kHz", "7.90 kHz", "8.37 kHz", "8.87 kHz", "9.40 kHz", "9.96 kHz", "10.5 kHz", "11.2 kHz", "11.8 kHz", "12.5 kHz"] },
  1018: { unit: "%", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  1019: { unit: "x", values: ["0.25x", "0.28x", "0.31x", "0.34x", "0.37x", "0.40x", "0.43x", "0.46x", "0.49x", "0.52x", "0.54x", "0.57x", "0.60x", "0.63x", "0.66x", "0.69x", "0.72x", "0.75x", "0.78x", "0.81x", "0.84x", "0.87x", "0.90x", "0.93x", "0.96x", "0.99x", "1.02x", "1.05x", "1.08x", "1.11x", "1.13x", "1.16x", "1.19x", "1.22x", "1.25x", "1.28x", "1.31x", "1.34x", "1.37x", "1.40x", "1.43x", "1.46x", "1.49x", "1.52x", "1.55x", "1.58x", "1.61x", "1.64x", "1.67x", "1.70x", "1.72x", "1.75x", "1.78x", "1.81x", "1.84x", "1.87x", "1.90x", "1.93x", "1.96x", "1.99x", "2.02x", "2.05x", "2.08x", "2.11x", "2.14x", "2.17x", "2.20x", "2.23x", "2.26x", "2.29x", "2.31x", "2.34x", "2.37x", "2.40x", "2.43x", "2.46x", "2.49x", "2.52x", "2.55x", "2.58x", "2.61x", "2.64x", "2.67x", "2.70x", "2.73x", "2.76x", "2.79x", "2.82x", "2.85x", "2.88x", "2.90x", "2.93x", "2.96x", "2.99x", "3.02x", "3.05x", "3.08x", "3.11x", "3.14x", "3.17x", "3.20x", "3.23x", "3.26x", "3.29x", "3.32x", "3.35x", "3.38x", "3.41x", "3.44x", "3.47x", "3.49x", "3.52x", "3.55x", "3.58x", "3.61x", "3.64x", "3.67x", "3.70x", "3.73x", "3.76x", "3.79x", "3.82x", "3.85x", "3.88x", "3.91x", "3.94x", "3.97x", "4.00x"] },
  1020: { unit: "Hz", values: ["0 Hz", "8.30 Hz", "16.7 Hz", "25.3 Hz", "34.0 Hz", "42.8 Hz", "51.8 Hz", "60.9 Hz", "70.1 Hz", "79.5 Hz", "89.0 Hz", "98.7 Hz", "109 Hz", "119 Hz", "129 Hz", "139 Hz", "150 Hz", "160 Hz", "171 Hz", "182 Hz", "194 Hz", "205 Hz", "217 Hz", "229 Hz", "241 Hz", "253 Hz", "266 Hz", "279 Hz", "292 Hz", "305 Hz", "318 Hz", "332 Hz", "346 Hz", "361 Hz", "375 Hz", "390 Hz", "406 Hz", "421 Hz", "437 Hz", "453 Hz", "470 Hz", "487 Hz", "504 Hz", "522 Hz", "540 Hz", "558 Hz", "577 Hz", "596 Hz", "616 Hz", "636 Hz", "657 Hz", "678 Hz", "700 Hz", "722 Hz", "745 Hz", "768 Hz", "792 Hz", "817 Hz", "842 Hz", "868 Hz", "895 Hz", "922 Hz", "950 Hz", "979 Hz", "1.01 kHz", "1.04 kHz", "1.07 kHz", "1.10 kHz", "1.14 kHz", "1.17 kHz", "1.21 kHz", "1.24 kHz", "1.28 kHz", "1.32 kHz", "1.36 kHz", "1.40 kHz", "1.45 kHz", "1.49 kHz", "1.54 kHz", "1.58 kHz", "1.63 kHz", "1.69 kHz", "1.74 kHz", "1.80 kHz", "1.85 kHz", "1.91 kHz", "1.98 kHz", "2.04 kHz", "2.11 kHz", "2.18 kHz", "2.26 kHz", "2.33 kHz", "2.42 kHz", "2.50 kHz", "2.59 kHz", "2.69 kHz", "2.79 kHz", "2.89 kHz", "3.00 kHz", "3.12 kHz", "3.24 kHz", "3.37 kHz", "3.51 kHz", "3.66 kHz", "3.82 kHz", "3.99 kHz", "4.17 kHz", "4.37 kHz", "4.58 kHz", "4.80 kHz", "5.05 kHz", "5.32 kHz", "5.61 kHz", "5.93 kHz", "6.28 kHz", "6.66 kHz", "7.09 kHz", "7.57 kHz", "8.11 kHz", "8.73 kHz", "9.43 kHz", "10.2 kHz", "11.2 kHz", "12.3 kHz", "13.6 kHz", "15.2 kHz", "17.2 kHz", "19.8 kHz"] },
  1021: { unit: "Q", values: ["Q 0.50", "Q 0.50", "Q 0.51", "Q 0.51", "Q 0.52", "Q 0.52", "Q 0.52", "Q 0.53", "Q 0.53", "Q 0.54", "Q 0.54", "Q 0.55", "Q 0.55", "Q 0.56", "Q 0.56", "Q 0.57", "Q 0.57", "Q 0.58", "Q 0.58", "Q 0.59", "Q 0.59", "Q 0.60", "Q 0.60", "Q 0.61", "Q 0.62", "Q 0.62", "Q 0.63", "Q 0.64", "Q 0.64", "Q 0.65", "Q 0.65", "Q 0.66", "Q 0.67", "Q 0.68", "Q 0.68", "Q 0.69", "Q 0.70", "Q 0.71", "Q 0.71", "Q 0.72", "Q 0.73", "Q 0.74", "Q 0.75", "Q 0.76", "Q 0.77", "Q 0.77", "Q 0.78", "Q 0.79", "Q 0.80", "Q 0.81", "Q 0.82", "Q 0.84", "Q 0.85", "Q 0.86", "Q 0.87", "Q 0.88", "Q 0.89", "Q 0.91", "Q 0.92", "Q 0.93", "Q 0.95", "Q 0.96", "Q 0.98", "Q 0.99", "Q 1.01", "Q 1.02", "Q 1.04", "Q 1.06", "Q 1.08", "Q 1.09", "Q 1.11", "Q 1.13", "Q 1.15", "Q 1.18", "Q 1.20", "Q 1.22", "Q 1.25", "Q 1.27", "Q 1.30", "Q 1.32", "Q 1.35", "Q 1.38", "Q 1.41", "Q 1.44", "Q 1.48", "Q 1.51", "Q 1.55", "Q 1.59", "Q 1.63", "Q 1.67", "Q 1.72", "Q 1.76", "Q 1.81", "Q 1.87", "Q 1.92", "Q 1.98", "Q 2.05", "Q 2.12", "Q 2.19", "Q 2.27", "Q 2.35", "Q 2.44", "Q 2.54", "Q 2.65", "Q 2.76", "Q 2.89", "Q 3.02", "Q 3.17", "Q 3.34", "Q 3.53", "Q 3.74", "Q 3.97", "Q 4.23", "Q 4.54", "Q 4.88", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25"] },
  1023: { unit: "dB", values: ["−8.0 dB", "−8.0 dB", "−7.9 dB", "−7.9 dB", "−7.8 dB", "−7.8 dB", "−7.7 dB", "−7.6 dB", "−7.5 dB", "−7.3 dB", "−7.2 dB", "−7.0 dB", "−6.9 dB", "−6.7 dB", "−6.5 dB", "−6.3 dB", "−6.1 dB", "−5.9 dB", "−5.7 dB", "−5.4 dB", "−5.2 dB", "−5.0 dB", "−4.7 dB", "−4.5 dB", "−4.2 dB", "−4.0 dB", "−3.7 dB", "−3.5 dB", "−3.2 dB", "−2.9 dB", "−2.7 dB", "−2.4 dB", "−2.1 dB", "−1.9 dB", "−1.6 dB", "−1.4 dB", "−1.1 dB", "−0.8 dB", "−0.6 dB", "−0.3 dB", "−0.0 dB", "+0.2 dB", "+0.5 dB", "+0.7 dB", "+1.0 dB", "+1.2 dB", "+1.5 dB", "+1.7 dB", "+2.0 dB", "+2.2 dB", "+2.5 dB", "+2.7 dB", "+3.0 dB", "+3.2 dB", "+3.4 dB", "+3.7 dB", "+3.9 dB", "+4.1 dB", "+4.4 dB", "+4.6 dB", "+4.8 dB", "+5.0 dB", "+5.2 dB", "+5.5 dB", "+5.7 dB", "+5.9 dB", "+6.1 dB", "+6.3 dB", "+6.5 dB", "+6.7 dB", "+6.9 dB", "+7.1 dB", "+7.3 dB", "+7.5 dB", "+7.7 dB", "+7.9 dB", "+8.1 dB", "+8.3 dB", "+8.5 dB", "+8.7 dB", "+8.9 dB", "+9.1 dB", "+9.3 dB", "+9.4 dB", "+9.6 dB", "+9.8 dB", "+10.0 dB", "+10.1 dB", "+10.3 dB", "+10.5 dB", "+10.7 dB", "+10.8 dB", "+11.0 dB", "+11.2 dB", "+11.3 dB", "+11.5 dB", "+11.7 dB", "+11.8 dB", "+12.0 dB", "+12.1 dB", "+12.3 dB", "+12.5 dB", "+12.6 dB", "+12.8 dB", "+12.9 dB", "+13.1 dB", "+13.2 dB", "+13.4 dB", "+13.5 dB", "+13.7 dB", "+13.8 dB", "+14.0 dB", "+14.1 dB", "+14.2 dB", "+14.4 dB", "+14.5 dB", "+14.7 dB", "+14.8 dB", "+14.9 dB", "+15.1 dB", "+15.2 dB", "+15.3 dB", "+15.5 dB", "+15.6 dB", "+15.7 dB", "+15.9 dB", "+16.0 dB", "+16.1 dB"] },
  1024: { unit: "Hz", values: ["2.9 h", "22 min", "6 min", "3 min", "0.012 Hz", "0.021 Hz", "0.033 Hz", "0.049 Hz", "0.070 Hz", "0.095 Hz", "0.13 Hz", "0.16 Hz", "0.21 Hz", "0.26 Hz", "0.32 Hz", "0.39 Hz", "0.47 Hz", "0.56 Hz", "0.65 Hz", "0.76 Hz", "0.88 Hz", "1.02 Hz", "1.16 Hz", "1.32 Hz", "1.49 Hz", "1.68 Hz", "1.88 Hz", "2.09 Hz", "2.33 Hz", "2.57 Hz", "2.84 Hz", "3.13 Hz", "3.43 Hz", "3.75 Hz", "4.09 Hz", "4.45 Hz", "4.83 Hz", "5.23 Hz", "5.66 Hz", "6.10 Hz", "6.57 Hz", "7.07 Hz", "7.58 Hz", "8.12 Hz", "8.69 Hz", "9.28 Hz", "9.90 Hz", "10.5 Hz", "11.2 Hz", "11.9 Hz", "12.7 Hz", "13.4 Hz", "14.2 Hz", "15.0 Hz", "15.9 Hz", "16.7 Hz", "17.7 Hz", "18.6 Hz", "19.6 Hz", "20.6 Hz", "21.6 Hz", "22.7 Hz", "23.8 Hz", "25.0 Hz", "26.2 Hz", "27.4 Hz", "28.7 Hz", "30.0 Hz", "31.3 Hz", "32.7 Hz", "34.1 Hz", "35.6 Hz", "37.1 Hz", "38.6 Hz", "40.2 Hz", "41.9 Hz", "43.5 Hz", "45.3 Hz", "47.0 Hz", "48.8 Hz", "50.7 Hz", "52.6 Hz", "54.5 Hz", "56.5 Hz", "58.6 Hz", "60.7 Hz", "62.8 Hz", "65.0 Hz", "67.2 Hz", "69.5 Hz", "71.9 Hz", "74.3 Hz", "76.7 Hz", "79.2 Hz", "81.8 Hz", "84.4 Hz", "87.0 Hz", "89.8 Hz", "92.5 Hz", "95.4 Hz", "98.3 Hz", "101 Hz", "104 Hz", "107 Hz", "110 Hz", "114 Hz", "117 Hz", "120 Hz", "124 Hz", "127 Hz", "130 Hz", "134 Hz", "138 Hz", "141 Hz", "145 Hz", "149 Hz", "153 Hz", "157 Hz", "161 Hz", "165 Hz", "169 Hz", "173 Hz", "177 Hz", "182 Hz", "186 Hz", "191 Hz", "195 Hz", "200 Hz"] },
  1026: { unit: "%", values: ["±0%", "±1%", "±2%", "±2%", "±3%", "±4%", "±5%", "±6%", "±6%", "±7%", "±8%", "±9%", "±9%", "±10%", "±11%", "±12%", "±13%", "±13%", "±14%", "±15%", "±16%", "±17%", "±17%", "±18%", "±19%", "±20%", "±20%", "±21%", "±22%", "±23%", "±24%", "±24%", "±25%", "±26%", "±27%", "±28%", "±28%", "±29%", "±30%", "±31%", "±31%", "±32%", "±33%", "±34%", "±35%", "±35%", "±36%", "±37%", "±38%", "±39%", "±39%", "±40%", "±41%", "±42%", "±43%", "±43%", "±44%", "±45%", "±46%", "±46%", "±47%", "±48%", "±49%", "±50%", "±50%", "±51%", "±52%", "±53%", "±54%", "±54%", "±55%", "±56%", "±57%", "±57%", "±58%", "±59%", "±60%", "±61%", "±61%", "±62%", "±63%", "±64%", "±65%", "±65%", "±66%", "±67%", "±68%", "±69%", "±69%", "±70%", "±71%", "±72%", "±72%", "±73%", "±74%", "±75%", "±76%", "±76%", "±77%", "±78%", "±79%", "±80%", "±80%", "±81%", "±82%", "±83%", "±83%", "±84%", "±85%", "±86%", "±87%", "±87%", "±88%", "±89%", "±90%", "±91%", "±91%", "±92%", "±93%", "±94%", "±94%", "±95%", "±96%", "±97%", "±98%", "±98%", "±99%", "±100%"] },
  1029: { unit: "deg", values: ["0°", "3°", "6°", "9°", "11°", "14°", "17°", "20°", "23°", "26°", "28°", "31°", "34°", "37°", "40°", "43°", "45°", "48°", "51°", "54°", "57°", "60°", "62°", "65°", "68°", "71°", "74°", "77°", "79°", "82°", "85°", "88°", "91°", "94°", "96°", "99°", "102°", "105°", "108°", "111°", "113°", "116°", "119°", "122°", "125°", "128°", "130°", "133°", "136°", "139°", "142°", "145°", "147°", "150°", "153°", "156°", "159°", "162°", "164°", "167°", "170°", "173°", "176°", "179°", "181°", "184°", "187°", "190°", "193°", "196°", "198°", "201°", "204°", "207°", "210°", "213°", "215°", "218°", "221°", "224°", "227°", "230°", "232°", "235°", "238°", "241°", "244°", "247°", "249°", "252°", "255°", "258°", "261°", "264°", "266°", "269°", "272°", "275°", "278°", "281°", "283°", "286°", "289°", "292°", "295°", "298°", "300°", "303°", "306°", "309°", "312°", "315°", "317°", "320°", "323°", "326°", "329°", "332°", "334°", "337°", "340°", "343°", "346°", "349°", "351°", "354°", "357°", "360°"] },
  1031: { unit: "dB", values: ["−∞ dB", "−42.1 dB", "−36.1 dB", "−32.5 dB", "−30.0 dB", "−28.1 dB", "−26.5 dB", "−25.2 dB", "−24.0 dB", "−23.0 dB", "−22.1 dB", "−21.2 dB", "−20.5 dB", "−19.8 dB", "−19.2 dB", "−18.6 dB", "−18.0 dB", "−17.5 dB", "−17.0 dB", "−16.5 dB", "−16.1 dB", "−15.6 dB", "−15.2 dB", "−14.8 dB", "−14.5 dB", "−14.1 dB", "−13.8 dB", "−13.4 dB", "−13.1 dB", "−12.8 dB", "−12.5 dB", "−12.2 dB", "−12.0 dB", "−11.7 dB", "−11.4 dB", "−11.2 dB", "−11.0 dB", "−10.7 dB", "−10.5 dB", "−10.3 dB", "−10.0 dB", "−9.8 dB", "−9.6 dB", "−9.4 dB", "−9.2 dB", "−9.0 dB", "−8.8 dB", "−8.6 dB", "−8.5 dB", "−8.3 dB", "−8.1 dB", "−7.9 dB", "−7.8 dB", "−7.6 dB", "−7.4 dB", "−7.3 dB", "−7.1 dB", "−7.0 dB", "−6.8 dB", "−6.7 dB", "−6.5 dB", "−6.4 dB", "−6.2 dB", "−6.1 dB", "−6.0 dB", "−5.8 dB", "−5.7 dB", "−5.6 dB", "−5.4 dB", "−5.3 dB", "−5.2 dB", "−5.1 dB", "−4.9 dB", "−4.8 dB", "−4.7 dB", "−4.6 dB", "−4.5 dB", "−4.3 dB", "−4.2 dB", "−4.1 dB", "−4.0 dB", "−3.9 dB", "−3.8 dB", "−3.7 dB", "−3.6 dB", "−3.5 dB", "−3.4 dB", "−3.3 dB", "−3.2 dB", "−3.1 dB", "−3.0 dB", "−2.9 dB", "−2.8 dB", "−2.7 dB", "−2.6 dB", "−2.5 dB", "−2.4 dB", "−2.3 dB", "−2.3 dB", "−2.2 dB", "−2.1 dB", "−2.0 dB", "−1.9 dB", "−1.8 dB", "−1.7 dB", "−1.7 dB", "−1.6 dB", "−1.5 dB", "−1.4 dB", "−1.3 dB", "−1.2 dB", "−1.2 dB", "−1.1 dB", "−1.0 dB", "−0.9 dB", "−0.9 dB", "−0.8 dB", "−0.7 dB", "−0.6 dB", "−0.6 dB", "−0.5 dB", "−0.4 dB", "−0.3 dB", "−0.3 dB", "−0.2 dB", "−0.1 dB", "−0.1 dB", "0.0 dB"] },
  1032: { unit: "L/R", values: ["L100%", "L98%", "L97%", "L95%", "L94%", "L92%", "L90%", "L89%", "L87%", "L86%", "L84%", "L83%", "L81%", "L79%", "L78%", "L76%", "L75%", "L73%", "L71%", "L70%", "L68%", "L67%", "L65%", "L63%", "L62%", "L60%", "L59%", "L57%", "L56%", "L54%", "L52%", "L51%", "L49%", "L48%", "L46%", "L44%", "L43%", "L41%", "L40%", "L38%", "L37%", "L35%", "L33%", "L32%", "L30%", "L29%", "L27%", "L25%", "L24%", "L22%", "L21%", "L19%", "L17%", "L16%", "L14%", "L13%", "L11%", "L10%", "L8%", "L6%", "L5%", "L3%", "L2%", "C", "R2%", "R3%", "R5%", "R6%", "R8%", "R9%", "R11%", "R13%", "R14%", "R16%", "R17%", "R19%", "R20%", "R22%", "R23%", "R25%", "R27%", "R28%", "R30%", "R31%", "R33%", "R34%", "R36%", "R38%", "R39%", "R41%", "R42%", "R44%", "R45%", "R47%", "R48%", "R50%", "R52%", "R53%", "R55%", "R56%", "R58%", "R59%", "R61%", "R63%", "R64%", "R66%", "R67%", "R69%", "R70%", "R72%", "R73%", "R75%", "R77%", "R78%", "R80%", "R81%", "R83%", "R84%", "R86%", "R88%", "R89%", "R91%", "R92%", "R94%", "R95%", "R97%", "R98%", "R100%"] },
  1033: { unit: "Hz", values: ["0 Hz", "61.8 Hz", "124 Hz", "188 Hz", "252 Hz", "317 Hz", "383 Hz", "450 Hz", "518 Hz", "586 Hz", "656 Hz", "727 Hz", "798 Hz", "871 Hz", "945 Hz", "1.02 kHz", "1.10 kHz", "1.17 kHz", "1.25 kHz", "1.33 kHz", "1.41 kHz", "1.49 kHz", "1.57 kHz", "1.66 kHz", "1.74 kHz", "1.83 kHz", "1.92 kHz", "2.01 kHz", "2.10 kHz", "2.19 kHz", "2.29 kHz", "2.38 kHz", "2.48 kHz", "2.58 kHz", "2.68 kHz", "2.78 kHz", "2.88 kHz", "2.99 kHz", "3.09 kHz", "3.20 kHz", "3.31 kHz", "3.43 kHz", "3.54 kHz", "3.66 kHz", "3.78 kHz", "3.90 kHz", "4.02 kHz", "4.15 kHz", "4.28 kHz", "4.41 kHz", "4.54 kHz", "4.67 kHz", "4.81 kHz", "4.95 kHz", "5.10 kHz", "5.24 kHz", "5.39 kHz", "5.55 kHz", "5.70 kHz", "5.86 kHz", "6.03 kHz", "6.19 kHz", "6.36 kHz", "6.53 kHz", "6.71 kHz", "6.89 kHz", "7.08 kHz", "7.27 kHz", "7.46 kHz", "7.66 kHz", "7.86 kHz", "8.07 kHz", "8.29 kHz", "8.50 kHz", "8.73 kHz", "8.96 kHz", "9.19 kHz", "9.43 kHz", "9.68 kHz", "9.94 kHz", "10.2 kHz", "10.5 kHz", "10.7 kHz", "11.0 kHz", "11.3 kHz", "11.6 kHz", "11.9 kHz", "12.2 kHz", "12.6 kHz", "12.9 kHz", "13.3 kHz", "13.6 kHz", "14.0 kHz", "14.4 kHz", "14.8 kHz", "15.2 kHz", "15.6 kHz", "16.0 kHz", "16.5 kHz", "17.0 kHz", "17.4 kHz", "18.0 kHz", "18.5 kHz", "19.0 kHz", "19.6 kHz", "20.2 kHz", "20.8 kHz", "21.4 kHz", "22.1 kHz", "22.8 kHz", "23.5 kHz", "24.3 kHz", "25.1 kHz", "25.9 kHz", "26.8 kHz", "27.7 kHz", "28.7 kHz", "29.7 kHz", "30.8 kHz", "32.0 kHz", "33.2 kHz", "34.5 kHz", "35.8 kHz", "37.3 kHz", "38.8 kHz", "40.5 kHz", "42.2 kHz", "44.1 kHz"] },
  1034: { unit: "dB", values: ["−0.1 dB", "+0.0 dB", "+0.1 dB", "+0.3 dB", "+0.4 dB", "+0.5 dB", "+0.7 dB", "+0.8 dB", "+1.0 dB", "+1.1 dB", "+1.2 dB", "+1.4 dB", "+1.5 dB", "+1.6 dB", "+1.8 dB", "+1.9 dB", "+2.1 dB", "+2.2 dB", "+2.3 dB", "+2.5 dB", "+2.6 dB", "+2.8 dB", "+2.9 dB", "+3.0 dB", "+3.2 dB", "+3.3 dB", "+3.5 dB", "+3.6 dB", "+3.8 dB", "+3.9 dB", "+4.0 dB", "+4.2 dB", "+4.3 dB", "+4.5 dB", "+4.6 dB", "+4.8 dB", "+4.9 dB", "+5.1 dB", "+5.2 dB", "+5.4 dB", "+5.5 dB", "+5.7 dB", "+5.8 dB", "+6.0 dB", "+6.1 dB", "+6.3 dB", "+6.4 dB", "+6.6 dB", "+6.8 dB", "+6.9 dB", "+7.1 dB", "+7.2 dB", "+7.4 dB", "+7.6 dB", "+7.7 dB", "+7.9 dB", "+8.1 dB", "+8.2 dB", "+8.4 dB", "+8.6 dB", "+8.7 dB", "+8.9 dB", "+9.1 dB", "+9.3 dB", "+9.5 dB", "+9.6 dB", "+9.8 dB", "+10.0 dB", "+10.2 dB", "+10.4 dB", "+10.6 dB", "+10.8 dB", "+11.0 dB", "+11.2 dB", "+11.4 dB", "+11.6 dB", "+11.8 dB", "+12.0 dB", "+12.2 dB", "+12.4 dB", "+12.7 dB", "+12.9 dB", "+13.1 dB", "+13.3 dB", "+13.6 dB", "+13.8 dB", "+14.1 dB", "+14.3 dB", "+14.6 dB", "+14.8 dB", "+15.1 dB", "+15.4 dB", "+15.6 dB", "+15.9 dB", "+16.2 dB", "+16.5 dB", "+16.8 dB", "+17.1 dB", "+17.5 dB", "+17.8 dB", "+18.1 dB", "+18.5 dB", "+18.9 dB", "+19.2 dB", "+19.6 dB", "+20.0 dB", "+20.5 dB", "+20.9 dB", "+21.4 dB", "+21.9 dB", "+22.4 dB", "+22.9 dB", "+23.5 dB", "+24.1 dB", "+24.7 dB", "+25.4 dB", "+26.1 dB", "+26.9 dB", "+27.8 dB", "+28.7 dB", "+29.8 dB", "+31.0 dB", "+32.3 dB", "+34.0 dB", "+35.9 dB", "+38.5 dB", "+42.0 dB", "+48.1 dB"] },
  2e3: { unit: "Hz", values: ["8.18 Hz", "8.66 Hz", "9.18 Hz", "9.72 Hz", "10.3 Hz", "10.9 Hz", "11.6 Hz", "12.2 Hz", "13.0 Hz", "13.8 Hz", "14.6 Hz", "15.4 Hz", "16.4 Hz", "17.3 Hz", "18.4 Hz", "19.4 Hz", "20.6 Hz", "21.8 Hz", "23.1 Hz", "24.5 Hz", "26.0 Hz", "27.5 Hz", "29.1 Hz", "30.9 Hz", "32.7 Hz", "34.6 Hz", "36.7 Hz", "38.9 Hz", "41.2 Hz", "43.7 Hz", "46.2 Hz", "49.0 Hz", "51.9 Hz", "55.0 Hz", "58.3 Hz", "61.7 Hz", "65.4 Hz", "69.3 Hz", "73.4 Hz", "77.8 Hz", "82.4 Hz", "87.3 Hz", "92.5 Hz", "98.0 Hz", "104 Hz", "110 Hz", "117 Hz", "123 Hz", "131 Hz", "139 Hz", "147 Hz", "156 Hz", "165 Hz", "175 Hz", "185 Hz", "196 Hz", "208 Hz", "220 Hz", "233 Hz", "247 Hz", "262 Hz", "277 Hz", "294 Hz", "311 Hz", "330 Hz", "349 Hz", "370 Hz", "392 Hz", "415 Hz", "440 Hz", "466 Hz", "494 Hz", "523 Hz", "554 Hz", "587 Hz", "622 Hz", "659 Hz", "698 Hz", "740 Hz", "784 Hz", "831 Hz", "880 Hz", "932 Hz", "988 Hz", "1.05 kHz", "1.11 kHz", "1.17 kHz", "1.24 kHz", "1.32 kHz", "1.40 kHz", "1.48 kHz", "1.57 kHz", "1.66 kHz", "1.76 kHz", "1.86 kHz", "1.98 kHz", "2.09 kHz", "2.22 kHz", "2.35 kHz", "2.49 kHz", "2.64 kHz", "2.79 kHz", "2.96 kHz", "3.14 kHz", "3.32 kHz", "3.52 kHz", "3.73 kHz", "3.95 kHz", "4.19 kHz", "4.43 kHz", "4.70 kHz", "4.98 kHz", "5.27 kHz", "5.59 kHz", "5.92 kHz", "6.27 kHz", "6.64 kHz", "7.04 kHz", "7.46 kHz", "7.90 kHz", "8.37 kHz", "8.87 kHz", "9.40 kHz", "9.96 kHz", "10.5 kHz", "11.2 kHz", "11.8 kHz", "12.5 kHz"] },
  2001: { unit: "ct", values: ["−52.3 ct", "−51.4 ct", "−50.6 ct", "−49.7 ct", "−48.9 ct", "−48.1 ct", "−47.2 ct", "−46.4 ct", "−45.6 ct", "−44.8 ct", "−43.9 ct", "−43.1 ct", "−42.3 ct", "−41.4 ct", "−40.6 ct", "−39.8 ct", "−38.9 ct", "−38.1 ct", "−37.3 ct", "−36.5 ct", "−35.6 ct", "−34.8 ct", "−34.0 ct", "−33.1 ct", "−32.3 ct", "−31.5 ct", "−30.7 ct", "−29.8 ct", "−29.0 ct", "−28.2 ct", "−27.4 ct", "−26.5 ct", "−25.7 ct", "−24.9 ct", "−24.1 ct", "−23.3 ct", "−22.4 ct", "−21.6 ct", "−20.8 ct", "−20.0 ct", "−19.2 ct", "−18.3 ct", "−17.5 ct", "−16.7 ct", "−15.9 ct", "−15.1 ct", "−14.2 ct", "−13.4 ct", "−12.6 ct", "−11.8 ct", "−11.0 ct", "−10.2 ct", "−9.3 ct", "−8.5 ct", "−7.7 ct", "−6.9 ct", "−6.1 ct", "−5.3 ct", "−4.5 ct", "−3.7 ct", "−2.8 ct", "−2.0 ct", "−1.2 ct", "−0.4 ct", "+0.4 ct", "+1.2 ct", "+2.0 ct", "+2.8 ct", "+3.6 ct", "+4.5 ct", "+5.3 ct", "+6.1 ct", "+6.9 ct", "+7.7 ct", "+8.5 ct", "+9.3 ct", "+10.1 ct", "+10.9 ct", "+11.7 ct", "+12.5 ct", "+13.3 ct", "+14.1 ct", "+14.9 ct", "+15.7 ct", "+16.5 ct", "+17.3 ct", "+18.1 ct", "+18.9 ct", "+19.7 ct", "+20.5 ct", "+21.3 ct", "+22.1 ct", "+22.9 ct", "+23.7 ct", "+24.5 ct", "+25.3 ct", "+26.1 ct", "+26.9 ct", "+27.7 ct", "+28.5 ct", "+29.3 ct", "+30.1 ct", "+30.9 ct", "+31.7 ct", "+32.5 ct", "+33.3 ct", "+34.1 ct", "+34.9 ct", "+35.7 ct", "+36.5 ct", "+37.3 ct", "+38.1 ct", "+38.9 ct", "+39.7 ct", "+40.5 ct", "+41.2 ct", "+42.0 ct", "+42.8 ct", "+43.6 ct", "+44.4 ct", "+45.2 ct", "+46.0 ct", "+46.8 ct", "+47.6 ct", "+48.4 ct", "+49.1 ct", "+49.9 ct", "+50.7 ct"] },
  2003: { unit: "%", values: ["0.0%", "0.4%", "0.8%", "1.2%", "1.6%", "2.0%", "2.4%", "2.8%", "3.1%", "3.5%", "3.9%", "4.3%", "4.7%", "5.1%", "5.5%", "5.9%", "6.3%", "6.7%", "7.1%", "7.5%", "7.9%", "8.3%", "8.7%", "9.1%", "9.4%", "9.8%", "10%", "11%", "11%", "11%", "12%", "12%", "13%", "13%", "13%", "14%", "14%", "15%", "15%", "15%", "16%", "16%", "17%", "17%", "17%", "18%", "18%", "19%", "19%", "19%", "20%", "20%", "20%", "21%", "21%", "22%", "22%", "22%", "23%", "23%", "24%", "24%", "24%", "25%", "25%", "26%", "26%", "26%", "27%", "27%", "28%", "28%", "28%", "29%", "29%", "30%", "30%", "30%", "31%", "31%", "31%", "32%", "32%", "33%", "33%", "33%", "34%", "34%", "35%", "35%", "35%", "36%", "36%", "37%", "37%", "37%", "38%", "38%", "39%", "39%", "39%", "40%", "40%", "41%", "41%", "41%", "42%", "42%", "43%", "43%", "43%", "44%", "44%", "44%", "45%", "45%", "46%", "46%", "46%", "47%", "47%", "48%", "48%", "48%", "49%", "49%", "50%", "50%"] },
  2004: { unit: "ms", values: ["0 ms", "2.9 ms", "4.3 ms", "4.3 ms", "5.8 ms", "7.2 ms", "8.7 ms", "10 ms", "12 ms", "13 ms", "14 ms", "14 ms", "16 ms", "17 ms", "19 ms", "20 ms", "22 ms", "23 ms", "25 ms", "28 ms", "29 ms", "30 ms", "32 ms", "33 ms", "35 ms", "36 ms", "39 ms", "41 ms", "42 ms", "43 ms", "46 ms", "48 ms", "51 ms", "52 ms", "54 ms", "57 ms", "58 ms", "61 ms", "62 ms", "65 ms", "68 ms", "70 ms", "72 ms", "75 ms", "78 ms", "81 ms", "84 ms", "86 ms", "88 ms", "93 ms", "96 ms", "99 ms", "101 ms", "104 ms", "109 ms", "112 ms", "115 ms", "119 ms", "123 ms", "126 ms", "130 ms", "135 ms", "139 ms", "144 ms", "148 ms", "152 ms", "158 ms", "162 ms", "168 ms", "173 ms", "178 ms", "184 ms", "190 ms", "197 ms", "203 ms", "210 ms", "216 ms", "223 ms", "231 ms", "239 ms", "246 ms", "255 ms", "264 ms", "274 ms", "283 ms", "293 ms", "304 ms", "315 ms", "328 ms", "339 ms", "352 ms", "367 ms", "381 ms", "396 ms", "412 ms", "429 ms", "448 ms", "468 ms", "489 ms", "512 ms", "536 ms", "563 ms", "590 ms", "621 ms", "654 ms", "690 ms", "729 ms", "773 ms", "822 ms", "876 ms", "935 ms", "1.00 s", "1.08 s", "1.17 s", "1.27 s", "1.38 s", "1.52 s", "1.69 s", "1.89 s", "2.15 s", "2.48 s", "2.91 s", "3.52 s", "4.44 s", "5.97 s", "9.02 s", "18.2 s", "∞"] },
  2005: { unit: "ms", values: ["1.45 ms", "13.0 ms", "24.6 ms", "36.2 ms", "49.3 ms", "60.9 ms", "73.9 ms", "85.5 ms", "98.6 ms", "112 ms", "125 ms", "139 ms", "152 ms", "167 ms", "181 ms", "196 ms", "210 ms", "225 ms", "241 ms", "257 ms", "273 ms", "289 ms", "304 ms", "322 ms", "339 ms", "357 ms", "374 ms", "393 ms", "412 ms", "431 ms", "449 ms", "470 ms", "490 ms", "510 ms", "531 ms", "552 ms", "574 ms", "597 ms", "621 ms", "644 ms", "668 ms", "693 ms", "718 ms", "744 ms", "770 ms", "797 ms", "825 ms", "853 ms", "882 ms", "912 ms", "942 ms", "974 ms", "1.01 s", "1.04 s", "1.07 s", "1.11 s", "1.14 s", "1.18 s", "1.22 s", "1.26 s", "1.30 s", "1.34 s", "1.38 s", "1.43 s", "1.47 s", "1.52 s", "1.57 s", "1.62 s", "1.67 s", "1.73 s", "1.78 s", "1.84 s", "1.90 s", "1.96 s", "2.03 s", "2.09 s", "2.16 s", "2.23 s", "2.31 s", "2.39 s", "2.47 s", "2.55 s", "2.64 s", "2.73 s", "2.83 s", "2.93 s", "3.04 s", "3.15 s", "3.27 s", "3.40 s", "3.53 s", "3.67 s", "3.81 s", "3.97 s", "4.13 s", "4.30 s", "4.49 s", "4.69 s", "4.90 s", "5.13 s", "5.37 s", "5.63 s", "5.91 s", "6.22 s", "6.55 s", "6.92 s", "7.32 s", "7.75 s", "8.24 s", "8.78 s", "9.38 s", "10.1 s", "10.8 s", "11.7 s", "12.7 s", "13.9 s", "15.3 s", "17.0 s", "19.0 s", "21.6 s", "24.8 s", "29.2 s", "35.4 s", "44.6 s", "59.9 s", "90.6 s", "183 s", "∞"] },
  2006: { unit: "%", values: ["−100%", "−98%", "−97%", "−95%", "−94%", "−92%", "−91%", "−89%", "−87%", "−86%", "−84%", "−83%", "−81%", "−79%", "−78%", "−76%", "−75%", "−73%", "−72%", "−70%", "−68%", "−67%", "−65%", "−64%", "−62%", "−61%", "−59%", "−57%", "−56%", "−54%", "−53%", "−51%", "−50%", "−48%", "−46%", "−45%", "−43%", "−42%", "−40%", "−39%", "−37%", "−35%", "−34%", "−32%", "−31%", "−29%", "−28%", "−26%", "−24%", "−23%", "−21%", "−20%", "−18%", "−17%", "−15%", "−13%", "−12%", "−10%", "−9%", "−7%", "−6%", "−4%", "−2%", "−1%", "+1%", "+2%", "+4%", "+6%", "+7%", "+9%", "+10%", "+12%", "+13%", "+15%", "+17%", "+18%", "+20%", "+21%", "+23%", "+24%", "+26%", "+28%", "+29%", "+31%", "+32%", "+34%", "+35%", "+37%", "+39%", "+40%", "+42%", "+43%", "+45%", "+46%", "+48%", "+50%", "+51%", "+53%", "+54%", "+56%", "+57%", "+59%", "+61%", "+62%", "+64%", "+65%", "+67%", "+68%", "+70%", "+72%", "+73%", "+75%", "+76%", "+78%", "+79%", "+81%", "+83%", "+84%", "+86%", "+87%", "+89%", "+91%", "+92%", "+94%", "+95%", "+97%", "+98%", "+100%"] },
  2007: { unit: "ms", values: ["1.45 ms", "2.90 ms", "4.35 ms", "4.35 ms", "5.80 ms", "7.25 ms", "8.70 ms", "10.1 ms", "11.6 ms", "13.0 ms", "14.5 ms", "14.5 ms", "15.9 ms", "17.4 ms", "18.8 ms", "20.3 ms", "21.7 ms", "23.2 ms", "24.6 ms", "27.5 ms", "29.0 ms", "30.4 ms", "31.9 ms", "33.3 ms", "34.8 ms", "36.2 ms", "39.1 ms", "40.6 ms", "42.0 ms", "43.5 ms", "46.4 ms", "47.8 ms", "50.7 ms", "52.2 ms", "53.6 ms", "56.5 ms", "58.0 ms", "60.9 ms", "62.3 ms", "65.2 ms", "68.1 ms", "69.6 ms", "72.5 ms", "75.4 ms", "78.3 ms", "81.2 ms", "84.1 ms", "85.5 ms", "88.4 ms", "92.8 ms", "95.7 ms", "98.6 ms", "101 ms", "104 ms", "109 ms", "112 ms", "115 ms", "119 ms", "123 ms", "126 ms", "130 ms", "135 ms", "139 ms", "144 ms", "148 ms", "152 ms", "158 ms", "162 ms", "168 ms", "173 ms", "178 ms", "184 ms", "190 ms", "197 ms", "203 ms", "210 ms", "216 ms", "223 ms", "231 ms", "239 ms", "246 ms", "255 ms", "264 ms", "274 ms", "283 ms", "293 ms", "304 ms", "315 ms", "328 ms", "339 ms", "352 ms", "367 ms", "381 ms", "396 ms", "412 ms", "429 ms", "448 ms", "468 ms", "489 ms", "512 ms", "536 ms", "563 ms", "590 ms", "621 ms", "654 ms", "690 ms", "729 ms", "773 ms", "822 ms", "876 ms", "935 ms", "1.00 s", "1.08 s", "1.17 s", "1.27 s", "1.38 s", "1.52 s", "1.69 s", "1.89 s", "2.15 s", "2.48 s", "2.91 s", "3.52 s", "4.44 s", "5.97 s", "9.02 s", "18.2 s", "∞"] },
  2008: { unit: "%", values: ["−100%", "−98%", "−97%", "−95%", "−94%", "−92%", "−91%", "−89%", "−87%", "−86%", "−84%", "−83%", "−81%", "−80%", "−78%", "−76%", "−75%", "−73%", "−72%", "−70%", "−69%", "−67%", "−65%", "−64%", "−62%", "−61%", "−59%", "−57%", "−56%", "−54%", "−53%", "−51%", "−50%", "−48%", "−46%", "−45%", "−43%", "−42%", "−40%", "−39%", "−37%", "−35%", "−34%", "−32%", "−31%", "−29%", "−28%", "−26%", "−24%", "−23%", "−21%", "−20%", "−18%", "−17%", "−15%", "−13%", "−12%", "−10%", "−9%", "−7%", "−6%", "−4%", "−2%", "−1%", "+1%", "+2%", "+4%", "+6%", "+7%", "+9%", "+10%", "+12%", "+13%", "+15%", "+17%", "+18%", "+20%", "+21%", "+23%", "+24%", "+26%", "+28%", "+29%", "+31%", "+32%", "+34%", "+35%", "+37%", "+39%", "+40%", "+42%", "+43%", "+45%", "+46%", "+48%", "+50%", "+51%", "+53%", "+54%", "+56%", "+57%", "+59%", "+61%", "+62%", "+64%", "+65%", "+67%", "+69%", "+70%", "+72%", "+73%", "+75%", "+76%", "+78%", "+80%", "+81%", "+83%", "+84%", "+86%", "+87%", "+89%", "+91%", "+92%", "+94%", "+95%", "+97%", "+98%", "+100%"] },
  2009: { unit: "st", values: ["0.0 st", "+0.0 st", "+0.1 st", "+0.3 st", "+0.5 st", "+0.8 st", "+1.2 st", "+1.6 st", "+2.1 st", "+2.6 st", "+3.1 st", "+3.7 st", "+4.4 st", "+5.0 st", "+5.7 st", "+6.4 st", "+7.1 st", "+7.8 st", "+8.6 st", "+9.4 st", "+10.1 st", "+10.9 st", "+11.7 st", "+12.4 st", "+13.2 st", "+14.0 st", "+14.7 st", "+15.5 st", "+16.2 st", "+17.0 st", "+17.7 st", "+18.5 st", "+19.2 st", "+19.9 st", "+20.6 st", "+21.3 st", "+22.0 st", "+22.7 st", "+23.4 st", "+24.1 st", "+24.7 st", "+25.4 st", "+26.0 st", "+26.7 st", "+27.3 st", "+27.9 st", "+28.5 st", "+29.1 st", "+29.7 st", "+30.3 st", "+30.9 st", "+31.5 st", "+32.0 st", "+32.6 st", "+33.1 st", "+33.7 st", "+34.2 st", "+34.8 st", "+35.3 st", "+35.8 st", "+36.3 st", "+36.8 st", "+37.3 st", "+37.8 st", "+38.3 st", "+38.8 st", "+39.2 st", "+39.7 st", "+40.2 st", "+40.6 st", "+41.1 st", "+41.5 st", "+42.0 st", "+42.4 st", "+42.8 st", "+43.2 st", "+43.7 st", "+44.1 st", "+44.5 st", "+44.9 st", "+45.3 st", "+45.7 st", "+46.1 st", "+46.5 st", "+46.9 st", "+47.3 st", "+47.6 st", "+48.0 st", "+48.4 st", "+48.8 st", "+49.1 st", "+49.5 st", "+49.8 st", "+50.2 st", "+50.5 st", "+50.9 st", "+51.2 st", "+51.6 st", "+51.9 st", "+52.2 st", "+52.6 st", "+52.9 st", "+53.2 st", "+53.6 st", "+53.9 st", "+54.2 st", "+54.5 st", "+54.8 st", "+55.1 st", "+55.4 st", "+55.7 st", "+56.0 st", "+56.3 st", "+56.6 st", "+56.9 st", "+57.2 st", "+57.5 st", "+57.8 st", "+58.1 st", "+58.4 st", "+58.6 st", "+58.9 st", "+59.2 st", "+59.5 st", "+59.7 st", "+60.0 st", "+60.3 st", "+60.5 st"] },
  2011: { unit: "%", values: ["±0%", "±1%", "±2%", "±2%", "±3%", "±4%", "±5%", "±6%", "±6%", "±7%", "±8%", "±9%", "±9%", "±10%", "±11%", "±12%", "±13%", "±13%", "±14%", "±15%", "±16%", "±17%", "±17%", "±18%", "±19%", "±20%", "±20%", "±21%", "±22%", "±23%", "±24%", "±24%", "±25%", "±26%", "±27%", "±28%", "±28%", "±29%", "±30%", "±31%", "±31%", "±32%", "±33%", "±34%", "±35%", "±35%", "±36%", "±37%", "±38%", "±39%", "±39%", "±40%", "±41%", "±42%", "±43%", "±43%", "±44%", "±45%", "±46%", "±46%", "±47%", "±48%", "±49%", "±50%", "±50%", "±51%", "±52%", "±53%", "±54%", "±54%", "±55%", "±56%", "±57%", "±57%", "±58%", "±59%", "±60%", "±61%", "±61%", "±62%", "±63%", "±64%", "±65%", "±65%", "±66%", "±67%", "±68%", "±69%", "±69%", "±70%", "±71%", "±72%", "±72%", "±73%", "±74%", "±75%", "±76%", "±76%", "±77%", "±78%", "±79%", "±80%", "±80%", "±81%", "±82%", "±83%", "±83%", "±84%", "±85%", "±86%", "±87%", "±87%", "±88%", "±89%", "±90%", "±91%", "±91%", "±92%", "±93%", "±94%", "±94%", "±95%", "±96%", "±97%", "±98%", "±98%", "±99%", "±100%"] },
  2013: { unit: "%", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  2014: { unit: "Hz", values: ["8.18 Hz", "8.66 Hz", "9.18 Hz", "9.72 Hz", "10.3 Hz", "10.9 Hz", "11.6 Hz", "12.2 Hz", "13.0 Hz", "13.8 Hz", "14.6 Hz", "15.4 Hz", "16.4 Hz", "17.3 Hz", "18.4 Hz", "19.4 Hz", "20.6 Hz", "21.8 Hz", "23.1 Hz", "24.5 Hz", "26.0 Hz", "27.5 Hz", "29.1 Hz", "30.9 Hz", "32.7 Hz", "34.6 Hz", "36.7 Hz", "38.9 Hz", "41.2 Hz", "43.7 Hz", "46.2 Hz", "49.0 Hz", "51.9 Hz", "55.0 Hz", "58.3 Hz", "61.7 Hz", "65.4 Hz", "69.3 Hz", "73.4 Hz", "77.8 Hz", "82.4 Hz", "87.3 Hz", "92.5 Hz", "98.0 Hz", "104 Hz", "110 Hz", "117 Hz", "123 Hz", "131 Hz", "139 Hz", "147 Hz", "156 Hz", "165 Hz", "175 Hz", "185 Hz", "196 Hz", "208 Hz", "220 Hz", "233 Hz", "247 Hz", "262 Hz", "277 Hz", "294 Hz", "311 Hz", "330 Hz", "349 Hz", "370 Hz", "392 Hz", "415 Hz", "440 Hz", "466 Hz", "494 Hz", "523 Hz", "554 Hz", "587 Hz", "622 Hz", "659 Hz", "698 Hz", "740 Hz", "784 Hz", "831 Hz", "880 Hz", "932 Hz", "988 Hz", "1.05 kHz", "1.11 kHz", "1.17 kHz", "1.24 kHz", "1.32 kHz", "1.40 kHz", "1.48 kHz", "1.57 kHz", "1.66 kHz", "1.76 kHz", "1.86 kHz", "1.98 kHz", "2.09 kHz", "2.22 kHz", "2.35 kHz", "2.49 kHz", "2.64 kHz", "2.79 kHz", "2.96 kHz", "3.14 kHz", "3.32 kHz", "3.52 kHz", "3.73 kHz", "3.95 kHz", "4.19 kHz", "4.43 kHz", "4.70 kHz", "4.98 kHz", "5.27 kHz", "5.59 kHz", "5.92 kHz", "6.27 kHz", "6.64 kHz", "7.04 kHz", "7.46 kHz", "7.90 kHz", "8.37 kHz", "8.87 kHz", "9.40 kHz", "9.96 kHz", "10.5 kHz", "11.2 kHz", "11.8 kHz", "12.5 kHz"] },
  2018: { unit: "%", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  2019: { unit: "x", values: ["0.25x", "0.28x", "0.31x", "0.34x", "0.37x", "0.40x", "0.43x", "0.46x", "0.49x", "0.52x", "0.54x", "0.57x", "0.60x", "0.63x", "0.66x", "0.69x", "0.72x", "0.75x", "0.78x", "0.81x", "0.84x", "0.87x", "0.90x", "0.93x", "0.96x", "0.99x", "1.02x", "1.05x", "1.08x", "1.11x", "1.13x", "1.16x", "1.19x", "1.22x", "1.25x", "1.28x", "1.31x", "1.34x", "1.37x", "1.40x", "1.43x", "1.46x", "1.49x", "1.52x", "1.55x", "1.58x", "1.61x", "1.64x", "1.67x", "1.70x", "1.72x", "1.75x", "1.78x", "1.81x", "1.84x", "1.87x", "1.90x", "1.93x", "1.96x", "1.99x", "2.02x", "2.05x", "2.08x", "2.11x", "2.14x", "2.17x", "2.20x", "2.23x", "2.26x", "2.29x", "2.31x", "2.34x", "2.37x", "2.40x", "2.43x", "2.46x", "2.49x", "2.52x", "2.55x", "2.58x", "2.61x", "2.64x", "2.67x", "2.70x", "2.73x", "2.76x", "2.79x", "2.82x", "2.85x", "2.88x", "2.90x", "2.93x", "2.96x", "2.99x", "3.02x", "3.05x", "3.08x", "3.11x", "3.14x", "3.17x", "3.20x", "3.23x", "3.26x", "3.29x", "3.32x", "3.35x", "3.38x", "3.41x", "3.44x", "3.47x", "3.49x", "3.52x", "3.55x", "3.58x", "3.61x", "3.64x", "3.67x", "3.70x", "3.73x", "3.76x", "3.79x", "3.82x", "3.85x", "3.88x", "3.91x", "3.94x", "3.97x", "4.00x"] },
  2020: { unit: "Hz", values: ["0 Hz", "8.30 Hz", "16.7 Hz", "25.3 Hz", "34.0 Hz", "42.8 Hz", "51.8 Hz", "60.9 Hz", "70.1 Hz", "79.5 Hz", "89.0 Hz", "98.7 Hz", "109 Hz", "119 Hz", "129 Hz", "139 Hz", "150 Hz", "160 Hz", "171 Hz", "182 Hz", "194 Hz", "205 Hz", "217 Hz", "229 Hz", "241 Hz", "253 Hz", "266 Hz", "279 Hz", "292 Hz", "305 Hz", "318 Hz", "332 Hz", "346 Hz", "361 Hz", "375 Hz", "390 Hz", "406 Hz", "421 Hz", "437 Hz", "453 Hz", "470 Hz", "487 Hz", "504 Hz", "522 Hz", "540 Hz", "558 Hz", "577 Hz", "596 Hz", "616 Hz", "636 Hz", "657 Hz", "678 Hz", "700 Hz", "722 Hz", "745 Hz", "768 Hz", "792 Hz", "817 Hz", "842 Hz", "868 Hz", "895 Hz", "922 Hz", "950 Hz", "979 Hz", "1.01 kHz", "1.04 kHz", "1.07 kHz", "1.10 kHz", "1.14 kHz", "1.17 kHz", "1.21 kHz", "1.24 kHz", "1.28 kHz", "1.32 kHz", "1.36 kHz", "1.40 kHz", "1.45 kHz", "1.49 kHz", "1.54 kHz", "1.58 kHz", "1.63 kHz", "1.69 kHz", "1.74 kHz", "1.80 kHz", "1.85 kHz", "1.91 kHz", "1.98 kHz", "2.04 kHz", "2.11 kHz", "2.18 kHz", "2.26 kHz", "2.33 kHz", "2.42 kHz", "2.50 kHz", "2.59 kHz", "2.69 kHz", "2.79 kHz", "2.89 kHz", "3.00 kHz", "3.12 kHz", "3.24 kHz", "3.37 kHz", "3.51 kHz", "3.66 kHz", "3.82 kHz", "3.99 kHz", "4.17 kHz", "4.37 kHz", "4.58 kHz", "4.80 kHz", "5.05 kHz", "5.32 kHz", "5.61 kHz", "5.93 kHz", "6.28 kHz", "6.66 kHz", "7.09 kHz", "7.57 kHz", "8.11 kHz", "8.73 kHz", "9.43 kHz", "10.2 kHz", "11.2 kHz", "12.3 kHz", "13.6 kHz", "15.2 kHz", "17.2 kHz", "19.8 kHz"] },
  2021: { unit: "Q", values: ["Q 0.50", "Q 0.50", "Q 0.51", "Q 0.51", "Q 0.52", "Q 0.52", "Q 0.52", "Q 0.53", "Q 0.53", "Q 0.54", "Q 0.54", "Q 0.55", "Q 0.55", "Q 0.56", "Q 0.56", "Q 0.57", "Q 0.57", "Q 0.58", "Q 0.58", "Q 0.59", "Q 0.59", "Q 0.60", "Q 0.60", "Q 0.61", "Q 0.62", "Q 0.62", "Q 0.63", "Q 0.64", "Q 0.64", "Q 0.65", "Q 0.65", "Q 0.66", "Q 0.67", "Q 0.68", "Q 0.68", "Q 0.69", "Q 0.70", "Q 0.71", "Q 0.71", "Q 0.72", "Q 0.73", "Q 0.74", "Q 0.75", "Q 0.76", "Q 0.77", "Q 0.77", "Q 0.78", "Q 0.79", "Q 0.80", "Q 0.81", "Q 0.82", "Q 0.84", "Q 0.85", "Q 0.86", "Q 0.87", "Q 0.88", "Q 0.89", "Q 0.91", "Q 0.92", "Q 0.93", "Q 0.95", "Q 0.96", "Q 0.98", "Q 0.99", "Q 1.01", "Q 1.02", "Q 1.04", "Q 1.06", "Q 1.08", "Q 1.09", "Q 1.11", "Q 1.13", "Q 1.15", "Q 1.18", "Q 1.20", "Q 1.22", "Q 1.25", "Q 1.27", "Q 1.30", "Q 1.32", "Q 1.35", "Q 1.38", "Q 1.41", "Q 1.44", "Q 1.48", "Q 1.51", "Q 1.55", "Q 1.59", "Q 1.63", "Q 1.67", "Q 1.72", "Q 1.76", "Q 1.81", "Q 1.87", "Q 1.92", "Q 1.98", "Q 2.05", "Q 2.12", "Q 2.19", "Q 2.27", "Q 2.35", "Q 2.44", "Q 2.54", "Q 2.65", "Q 2.76", "Q 2.89", "Q 3.02", "Q 3.17", "Q 3.34", "Q 3.53", "Q 3.74", "Q 3.97", "Q 4.23", "Q 4.54", "Q 4.88", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25"] },
  2023: { unit: "dB", values: ["−8.0 dB", "−8.0 dB", "−7.9 dB", "−7.9 dB", "−7.8 dB", "−7.8 dB", "−7.7 dB", "−7.6 dB", "−7.5 dB", "−7.3 dB", "−7.2 dB", "−7.0 dB", "−6.9 dB", "−6.7 dB", "−6.5 dB", "−6.3 dB", "−6.1 dB", "−5.9 dB", "−5.7 dB", "−5.4 dB", "−5.2 dB", "−5.0 dB", "−4.7 dB", "−4.5 dB", "−4.2 dB", "−4.0 dB", "−3.7 dB", "−3.5 dB", "−3.2 dB", "−2.9 dB", "−2.7 dB", "−2.4 dB", "−2.1 dB", "−1.9 dB", "−1.6 dB", "−1.4 dB", "−1.1 dB", "−0.8 dB", "−0.6 dB", "−0.3 dB", "−0.0 dB", "+0.2 dB", "+0.5 dB", "+0.7 dB", "+1.0 dB", "+1.2 dB", "+1.5 dB", "+1.7 dB", "+2.0 dB", "+2.2 dB", "+2.5 dB", "+2.7 dB", "+3.0 dB", "+3.2 dB", "+3.4 dB", "+3.7 dB", "+3.9 dB", "+4.1 dB", "+4.4 dB", "+4.6 dB", "+4.8 dB", "+5.0 dB", "+5.2 dB", "+5.5 dB", "+5.7 dB", "+5.9 dB", "+6.1 dB", "+6.3 dB", "+6.5 dB", "+6.7 dB", "+6.9 dB", "+7.1 dB", "+7.3 dB", "+7.5 dB", "+7.7 dB", "+7.9 dB", "+8.1 dB", "+8.3 dB", "+8.5 dB", "+8.7 dB", "+8.9 dB", "+9.1 dB", "+9.3 dB", "+9.4 dB", "+9.6 dB", "+9.8 dB", "+10.0 dB", "+10.1 dB", "+10.3 dB", "+10.5 dB", "+10.7 dB", "+10.8 dB", "+11.0 dB", "+11.2 dB", "+11.3 dB", "+11.5 dB", "+11.7 dB", "+11.8 dB", "+12.0 dB", "+12.1 dB", "+12.3 dB", "+12.5 dB", "+12.6 dB", "+12.8 dB", "+12.9 dB", "+13.1 dB", "+13.2 dB", "+13.4 dB", "+13.5 dB", "+13.7 dB", "+13.8 dB", "+14.0 dB", "+14.1 dB", "+14.2 dB", "+14.4 dB", "+14.5 dB", "+14.7 dB", "+14.8 dB", "+14.9 dB", "+15.1 dB", "+15.2 dB", "+15.3 dB", "+15.5 dB", "+15.6 dB", "+15.7 dB", "+15.9 dB", "+16.0 dB", "+16.1 dB"] },
  2024: { unit: "Hz", values: ["2.9 h", "22 min", "6 min", "3 min", "0.012 Hz", "0.021 Hz", "0.033 Hz", "0.049 Hz", "0.070 Hz", "0.095 Hz", "0.13 Hz", "0.16 Hz", "0.21 Hz", "0.26 Hz", "0.32 Hz", "0.39 Hz", "0.47 Hz", "0.56 Hz", "0.65 Hz", "0.76 Hz", "0.88 Hz", "1.02 Hz", "1.16 Hz", "1.32 Hz", "1.49 Hz", "1.68 Hz", "1.88 Hz", "2.09 Hz", "2.33 Hz", "2.57 Hz", "2.84 Hz", "3.13 Hz", "3.43 Hz", "3.75 Hz", "4.09 Hz", "4.45 Hz", "4.83 Hz", "5.23 Hz", "5.66 Hz", "6.10 Hz", "6.57 Hz", "7.07 Hz", "7.58 Hz", "8.12 Hz", "8.69 Hz", "9.28 Hz", "9.90 Hz", "10.5 Hz", "11.2 Hz", "11.9 Hz", "12.7 Hz", "13.4 Hz", "14.2 Hz", "15.0 Hz", "15.9 Hz", "16.7 Hz", "17.7 Hz", "18.6 Hz", "19.6 Hz", "20.6 Hz", "21.6 Hz", "22.7 Hz", "23.8 Hz", "25.0 Hz", "26.2 Hz", "27.4 Hz", "28.7 Hz", "30.0 Hz", "31.3 Hz", "32.7 Hz", "34.1 Hz", "35.6 Hz", "37.1 Hz", "38.6 Hz", "40.2 Hz", "41.9 Hz", "43.5 Hz", "45.3 Hz", "47.0 Hz", "48.8 Hz", "50.7 Hz", "52.6 Hz", "54.5 Hz", "56.5 Hz", "58.6 Hz", "60.7 Hz", "62.8 Hz", "65.0 Hz", "67.2 Hz", "69.5 Hz", "71.9 Hz", "74.3 Hz", "76.7 Hz", "79.2 Hz", "81.8 Hz", "84.4 Hz", "87.0 Hz", "89.8 Hz", "92.5 Hz", "95.4 Hz", "98.3 Hz", "101 Hz", "104 Hz", "107 Hz", "110 Hz", "114 Hz", "117 Hz", "120 Hz", "124 Hz", "127 Hz", "130 Hz", "134 Hz", "138 Hz", "141 Hz", "145 Hz", "149 Hz", "153 Hz", "157 Hz", "161 Hz", "165 Hz", "169 Hz", "173 Hz", "177 Hz", "182 Hz", "186 Hz", "191 Hz", "195 Hz", "200 Hz"] },
  2026: { unit: "%", values: ["±0%", "±1%", "±2%", "±2%", "±3%", "±4%", "±5%", "±6%", "±6%", "±7%", "±8%", "±9%", "±9%", "±10%", "±11%", "±12%", "±13%", "±13%", "±14%", "±15%", "±16%", "±17%", "±17%", "±18%", "±19%", "±20%", "±20%", "±21%", "±22%", "±23%", "±24%", "±24%", "±25%", "±26%", "±27%", "±28%", "±28%", "±29%", "±30%", "±31%", "±31%", "±32%", "±33%", "±34%", "±35%", "±35%", "±36%", "±37%", "±38%", "±39%", "±39%", "±40%", "±41%", "±42%", "±43%", "±43%", "±44%", "±45%", "±46%", "±46%", "±47%", "±48%", "±49%", "±50%", "±50%", "±51%", "±52%", "±53%", "±54%", "±54%", "±55%", "±56%", "±57%", "±57%", "±58%", "±59%", "±60%", "±61%", "±61%", "±62%", "±63%", "±64%", "±65%", "±65%", "±66%", "±67%", "±68%", "±69%", "±69%", "±70%", "±71%", "±72%", "±72%", "±73%", "±74%", "±75%", "±76%", "±76%", "±77%", "±78%", "±79%", "±80%", "±80%", "±81%", "±82%", "±83%", "±83%", "±84%", "±85%", "±86%", "±87%", "±87%", "±88%", "±89%", "±90%", "±91%", "±91%", "±92%", "±93%", "±94%", "±94%", "±95%", "±96%", "±97%", "±98%", "±98%", "±99%", "±100%"] },
  2029: { unit: "deg", values: ["0°", "3°", "6°", "9°", "11°", "14°", "17°", "20°", "23°", "26°", "28°", "31°", "34°", "37°", "40°", "43°", "45°", "48°", "51°", "54°", "57°", "60°", "62°", "65°", "68°", "71°", "74°", "77°", "79°", "82°", "85°", "88°", "91°", "94°", "96°", "99°", "102°", "105°", "108°", "111°", "113°", "116°", "119°", "122°", "125°", "128°", "130°", "133°", "136°", "139°", "142°", "145°", "147°", "150°", "153°", "156°", "159°", "162°", "164°", "167°", "170°", "173°", "176°", "179°", "181°", "184°", "187°", "190°", "193°", "196°", "198°", "201°", "204°", "207°", "210°", "213°", "215°", "218°", "221°", "224°", "227°", "230°", "232°", "235°", "238°", "241°", "244°", "247°", "249°", "252°", "255°", "258°", "261°", "264°", "266°", "269°", "272°", "275°", "278°", "281°", "283°", "286°", "289°", "292°", "295°", "298°", "300°", "303°", "306°", "309°", "312°", "315°", "317°", "320°", "323°", "326°", "329°", "332°", "334°", "337°", "340°", "343°", "346°", "349°", "351°", "354°", "357°", "360°"] },
  2031: { unit: "dB", values: ["−∞ dB", "−42.1 dB", "−36.1 dB", "−32.5 dB", "−30.0 dB", "−28.1 dB", "−26.5 dB", "−25.2 dB", "−24.0 dB", "−23.0 dB", "−22.1 dB", "−21.2 dB", "−20.5 dB", "−19.8 dB", "−19.2 dB", "−18.6 dB", "−18.0 dB", "−17.5 dB", "−17.0 dB", "−16.5 dB", "−16.1 dB", "−15.6 dB", "−15.2 dB", "−14.8 dB", "−14.5 dB", "−14.1 dB", "−13.8 dB", "−13.4 dB", "−13.1 dB", "−12.8 dB", "−12.5 dB", "−12.2 dB", "−12.0 dB", "−11.7 dB", "−11.4 dB", "−11.2 dB", "−11.0 dB", "−10.7 dB", "−10.5 dB", "−10.3 dB", "−10.0 dB", "−9.8 dB", "−9.6 dB", "−9.4 dB", "−9.2 dB", "−9.0 dB", "−8.8 dB", "−8.6 dB", "−8.5 dB", "−8.3 dB", "−8.1 dB", "−7.9 dB", "−7.8 dB", "−7.6 dB", "−7.4 dB", "−7.3 dB", "−7.1 dB", "−7.0 dB", "−6.8 dB", "−6.7 dB", "−6.5 dB", "−6.4 dB", "−6.2 dB", "−6.1 dB", "−6.0 dB", "−5.8 dB", "−5.7 dB", "−5.6 dB", "−5.4 dB", "−5.3 dB", "−5.2 dB", "−5.1 dB", "−4.9 dB", "−4.8 dB", "−4.7 dB", "−4.6 dB", "−4.5 dB", "−4.3 dB", "−4.2 dB", "−4.1 dB", "−4.0 dB", "−3.9 dB", "−3.8 dB", "−3.7 dB", "−3.6 dB", "−3.5 dB", "−3.4 dB", "−3.3 dB", "−3.2 dB", "−3.1 dB", "−3.0 dB", "−2.9 dB", "−2.8 dB", "−2.7 dB", "−2.6 dB", "−2.5 dB", "−2.4 dB", "−2.3 dB", "−2.3 dB", "−2.2 dB", "−2.1 dB", "−2.0 dB", "−1.9 dB", "−1.8 dB", "−1.7 dB", "−1.7 dB", "−1.6 dB", "−1.5 dB", "−1.4 dB", "−1.3 dB", "−1.2 dB", "−1.2 dB", "−1.1 dB", "−1.0 dB", "−0.9 dB", "−0.9 dB", "−0.8 dB", "−0.7 dB", "−0.6 dB", "−0.6 dB", "−0.5 dB", "−0.4 dB", "−0.3 dB", "−0.3 dB", "−0.2 dB", "−0.1 dB", "−0.1 dB", "0.0 dB"] },
  2032: { unit: "L/R", values: ["L100%", "L98%", "L97%", "L95%", "L94%", "L92%", "L90%", "L89%", "L87%", "L86%", "L84%", "L83%", "L81%", "L79%", "L78%", "L76%", "L75%", "L73%", "L71%", "L70%", "L68%", "L67%", "L65%", "L63%", "L62%", "L60%", "L59%", "L57%", "L56%", "L54%", "L52%", "L51%", "L49%", "L48%", "L46%", "L44%", "L43%", "L41%", "L40%", "L38%", "L37%", "L35%", "L33%", "L32%", "L30%", "L29%", "L27%", "L25%", "L24%", "L22%", "L21%", "L19%", "L17%", "L16%", "L14%", "L13%", "L11%", "L10%", "L8%", "L6%", "L5%", "L3%", "L2%", "C", "R2%", "R3%", "R5%", "R6%", "R8%", "R9%", "R11%", "R13%", "R14%", "R16%", "R17%", "R19%", "R20%", "R22%", "R23%", "R25%", "R27%", "R28%", "R30%", "R31%", "R33%", "R34%", "R36%", "R38%", "R39%", "R41%", "R42%", "R44%", "R45%", "R47%", "R48%", "R50%", "R52%", "R53%", "R55%", "R56%", "R58%", "R59%", "R61%", "R63%", "R64%", "R66%", "R67%", "R69%", "R70%", "R72%", "R73%", "R75%", "R77%", "R78%", "R80%", "R81%", "R83%", "R84%", "R86%", "R88%", "R89%", "R91%", "R92%", "R94%", "R95%", "R97%", "R98%", "R100%"] },
  2033: { unit: "Hz", values: ["0 Hz", "61.8 Hz", "124 Hz", "188 Hz", "252 Hz", "317 Hz", "383 Hz", "450 Hz", "518 Hz", "586 Hz", "656 Hz", "727 Hz", "798 Hz", "871 Hz", "945 Hz", "1.02 kHz", "1.10 kHz", "1.17 kHz", "1.25 kHz", "1.33 kHz", "1.41 kHz", "1.49 kHz", "1.57 kHz", "1.66 kHz", "1.74 kHz", "1.83 kHz", "1.92 kHz", "2.01 kHz", "2.10 kHz", "2.19 kHz", "2.29 kHz", "2.38 kHz", "2.48 kHz", "2.58 kHz", "2.68 kHz", "2.78 kHz", "2.88 kHz", "2.99 kHz", "3.09 kHz", "3.20 kHz", "3.31 kHz", "3.43 kHz", "3.54 kHz", "3.66 kHz", "3.78 kHz", "3.90 kHz", "4.02 kHz", "4.15 kHz", "4.28 kHz", "4.41 kHz", "4.54 kHz", "4.67 kHz", "4.81 kHz", "4.95 kHz", "5.10 kHz", "5.24 kHz", "5.39 kHz", "5.55 kHz", "5.70 kHz", "5.86 kHz", "6.03 kHz", "6.19 kHz", "6.36 kHz", "6.53 kHz", "6.71 kHz", "6.89 kHz", "7.08 kHz", "7.27 kHz", "7.46 kHz", "7.66 kHz", "7.86 kHz", "8.07 kHz", "8.29 kHz", "8.50 kHz", "8.73 kHz", "8.96 kHz", "9.19 kHz", "9.43 kHz", "9.68 kHz", "9.94 kHz", "10.2 kHz", "10.5 kHz", "10.7 kHz", "11.0 kHz", "11.3 kHz", "11.6 kHz", "11.9 kHz", "12.2 kHz", "12.6 kHz", "12.9 kHz", "13.3 kHz", "13.6 kHz", "14.0 kHz", "14.4 kHz", "14.8 kHz", "15.2 kHz", "15.6 kHz", "16.0 kHz", "16.5 kHz", "17.0 kHz", "17.4 kHz", "18.0 kHz", "18.5 kHz", "19.0 kHz", "19.6 kHz", "20.2 kHz", "20.8 kHz", "21.4 kHz", "22.1 kHz", "22.8 kHz", "23.5 kHz", "24.3 kHz", "25.1 kHz", "25.9 kHz", "26.8 kHz", "27.7 kHz", "28.7 kHz", "29.7 kHz", "30.8 kHz", "32.0 kHz", "33.2 kHz", "34.5 kHz", "35.8 kHz", "37.3 kHz", "38.8 kHz", "40.5 kHz", "42.2 kHz", "44.1 kHz"] },
  2034: { unit: "dB", values: ["−0.1 dB", "+0.0 dB", "+0.1 dB", "+0.3 dB", "+0.4 dB", "+0.5 dB", "+0.7 dB", "+0.8 dB", "+1.0 dB", "+1.1 dB", "+1.2 dB", "+1.4 dB", "+1.5 dB", "+1.6 dB", "+1.8 dB", "+1.9 dB", "+2.1 dB", "+2.2 dB", "+2.3 dB", "+2.5 dB", "+2.6 dB", "+2.8 dB", "+2.9 dB", "+3.0 dB", "+3.2 dB", "+3.3 dB", "+3.5 dB", "+3.6 dB", "+3.8 dB", "+3.9 dB", "+4.0 dB", "+4.2 dB", "+4.3 dB", "+4.5 dB", "+4.6 dB", "+4.8 dB", "+4.9 dB", "+5.1 dB", "+5.2 dB", "+5.4 dB", "+5.5 dB", "+5.7 dB", "+5.8 dB", "+6.0 dB", "+6.1 dB", "+6.3 dB", "+6.4 dB", "+6.6 dB", "+6.8 dB", "+6.9 dB", "+7.1 dB", "+7.2 dB", "+7.4 dB", "+7.6 dB", "+7.7 dB", "+7.9 dB", "+8.1 dB", "+8.2 dB", "+8.4 dB", "+8.6 dB", "+8.7 dB", "+8.9 dB", "+9.1 dB", "+9.3 dB", "+9.5 dB", "+9.6 dB", "+9.8 dB", "+10.0 dB", "+10.2 dB", "+10.4 dB", "+10.6 dB", "+10.8 dB", "+11.0 dB", "+11.2 dB", "+11.4 dB", "+11.6 dB", "+11.8 dB", "+12.0 dB", "+12.2 dB", "+12.4 dB", "+12.7 dB", "+12.9 dB", "+13.1 dB", "+13.3 dB", "+13.6 dB", "+13.8 dB", "+14.1 dB", "+14.3 dB", "+14.6 dB", "+14.8 dB", "+15.1 dB", "+15.4 dB", "+15.6 dB", "+15.9 dB", "+16.2 dB", "+16.5 dB", "+16.8 dB", "+17.1 dB", "+17.5 dB", "+17.8 dB", "+18.1 dB", "+18.5 dB", "+18.9 dB", "+19.2 dB", "+19.6 dB", "+20.0 dB", "+20.5 dB", "+20.9 dB", "+21.4 dB", "+21.9 dB", "+22.4 dB", "+22.9 dB", "+23.5 dB", "+24.1 dB", "+24.7 dB", "+25.4 dB", "+26.1 dB", "+26.9 dB", "+27.8 dB", "+28.7 dB", "+29.8 dB", "+31.0 dB", "+32.3 dB", "+34.0 dB", "+35.9 dB", "+38.5 dB", "+42.0 dB", "+48.1 dB"] },
  3e3: { unit: "Hz", values: ["8.18 Hz", "8.66 Hz", "9.18 Hz", "9.72 Hz", "10.3 Hz", "10.9 Hz", "11.6 Hz", "12.2 Hz", "13.0 Hz", "13.8 Hz", "14.6 Hz", "15.4 Hz", "16.4 Hz", "17.3 Hz", "18.4 Hz", "19.4 Hz", "20.6 Hz", "21.8 Hz", "23.1 Hz", "24.5 Hz", "26.0 Hz", "27.5 Hz", "29.1 Hz", "30.9 Hz", "32.7 Hz", "34.6 Hz", "36.7 Hz", "38.9 Hz", "41.2 Hz", "43.7 Hz", "46.2 Hz", "49.0 Hz", "51.9 Hz", "55.0 Hz", "58.3 Hz", "61.7 Hz", "65.4 Hz", "69.3 Hz", "73.4 Hz", "77.8 Hz", "82.4 Hz", "87.3 Hz", "92.5 Hz", "98.0 Hz", "104 Hz", "110 Hz", "117 Hz", "123 Hz", "131 Hz", "139 Hz", "147 Hz", "156 Hz", "165 Hz", "175 Hz", "185 Hz", "196 Hz", "208 Hz", "220 Hz", "233 Hz", "247 Hz", "262 Hz", "277 Hz", "294 Hz", "311 Hz", "330 Hz", "349 Hz", "370 Hz", "392 Hz", "415 Hz", "440 Hz", "466 Hz", "494 Hz", "523 Hz", "554 Hz", "587 Hz", "622 Hz", "659 Hz", "698 Hz", "740 Hz", "784 Hz", "831 Hz", "880 Hz", "932 Hz", "988 Hz", "1.05 kHz", "1.11 kHz", "1.17 kHz", "1.24 kHz", "1.32 kHz", "1.40 kHz", "1.48 kHz", "1.57 kHz", "1.66 kHz", "1.76 kHz", "1.86 kHz", "1.98 kHz", "2.09 kHz", "2.22 kHz", "2.35 kHz", "2.49 kHz", "2.64 kHz", "2.79 kHz", "2.96 kHz", "3.14 kHz", "3.32 kHz", "3.52 kHz", "3.73 kHz", "3.95 kHz", "4.19 kHz", "4.43 kHz", "4.70 kHz", "4.98 kHz", "5.27 kHz", "5.59 kHz", "5.92 kHz", "6.27 kHz", "6.64 kHz", "7.04 kHz", "7.46 kHz", "7.90 kHz", "8.37 kHz", "8.87 kHz", "9.40 kHz", "9.96 kHz", "10.5 kHz", "11.2 kHz", "11.8 kHz", "12.5 kHz"] },
  3001: { unit: "ct", values: ["−52.3 ct", "−51.4 ct", "−50.6 ct", "−49.7 ct", "−48.9 ct", "−48.1 ct", "−47.2 ct", "−46.4 ct", "−45.6 ct", "−44.8 ct", "−43.9 ct", "−43.1 ct", "−42.3 ct", "−41.4 ct", "−40.6 ct", "−39.8 ct", "−38.9 ct", "−38.1 ct", "−37.3 ct", "−36.5 ct", "−35.6 ct", "−34.8 ct", "−34.0 ct", "−33.1 ct", "−32.3 ct", "−31.5 ct", "−30.7 ct", "−29.8 ct", "−29.0 ct", "−28.2 ct", "−27.4 ct", "−26.5 ct", "−25.7 ct", "−24.9 ct", "−24.1 ct", "−23.3 ct", "−22.4 ct", "−21.6 ct", "−20.8 ct", "−20.0 ct", "−19.2 ct", "−18.3 ct", "−17.5 ct", "−16.7 ct", "−15.9 ct", "−15.1 ct", "−14.2 ct", "−13.4 ct", "−12.6 ct", "−11.8 ct", "−11.0 ct", "−10.2 ct", "−9.3 ct", "−8.5 ct", "−7.7 ct", "−6.9 ct", "−6.1 ct", "−5.3 ct", "−4.5 ct", "−3.7 ct", "−2.8 ct", "−2.0 ct", "−1.2 ct", "−0.4 ct", "+0.4 ct", "+1.2 ct", "+2.0 ct", "+2.8 ct", "+3.6 ct", "+4.5 ct", "+5.3 ct", "+6.1 ct", "+6.9 ct", "+7.7 ct", "+8.5 ct", "+9.3 ct", "+10.1 ct", "+10.9 ct", "+11.7 ct", "+12.5 ct", "+13.3 ct", "+14.1 ct", "+14.9 ct", "+15.7 ct", "+16.5 ct", "+17.3 ct", "+18.1 ct", "+18.9 ct", "+19.7 ct", "+20.5 ct", "+21.3 ct", "+22.1 ct", "+22.9 ct", "+23.7 ct", "+24.5 ct", "+25.3 ct", "+26.1 ct", "+26.9 ct", "+27.7 ct", "+28.5 ct", "+29.3 ct", "+30.1 ct", "+30.9 ct", "+31.7 ct", "+32.5 ct", "+33.3 ct", "+34.1 ct", "+34.9 ct", "+35.7 ct", "+36.5 ct", "+37.3 ct", "+38.1 ct", "+38.9 ct", "+39.7 ct", "+40.5 ct", "+41.2 ct", "+42.0 ct", "+42.8 ct", "+43.6 ct", "+44.4 ct", "+45.2 ct", "+46.0 ct", "+46.8 ct", "+47.6 ct", "+48.4 ct", "+49.1 ct", "+49.9 ct", "+50.7 ct"] },
  3002: { unit: "Hz", values: ["0 Hz", "173 Hz", "346 Hz", "520 Hz", "693 Hz", "866 Hz", "1.04 kHz", "1.21 kHz", "1.39 kHz", "1.56 kHz", "1.73 kHz", "1.91 kHz", "2.08 kHz", "2.25 kHz", "2.43 kHz", "2.60 kHz", "2.77 kHz", "2.94 kHz", "3.12 kHz", "3.29 kHz", "3.46 kHz", "3.64 kHz", "3.81 kHz", "3.98 kHz", "4.16 kHz", "4.33 kHz", "4.50 kHz", "4.68 kHz", "4.85 kHz", "5.02 kHz", "5.20 kHz", "5.37 kHz", "5.54 kHz", "5.72 kHz", "5.89 kHz", "6.06 kHz", "6.24 kHz", "6.41 kHz", "6.58 kHz", "6.76 kHz", "6.93 kHz", "7.10 kHz", "7.28 kHz", "7.45 kHz", "7.62 kHz", "7.80 kHz", "7.97 kHz", "8.14 kHz", "8.31 kHz", "8.49 kHz", "8.66 kHz", "8.83 kHz", "9.01 kHz", "9.18 kHz", "9.35 kHz", "9.53 kHz", "9.70 kHz", "9.87 kHz", "10.0 kHz", "10.2 kHz", "10.4 kHz", "10.6 kHz", "10.7 kHz", "10.9 kHz", "11.1 kHz", "11.3 kHz", "11.4 kHz", "11.6 kHz", "11.8 kHz", "12.0 kHz", "12.1 kHz", "12.3 kHz", "12.5 kHz", "12.6 kHz", "12.8 kHz", "13.0 kHz", "13.2 kHz", "13.3 kHz", "13.5 kHz", "13.7 kHz", "13.9 kHz", "14.0 kHz", "14.2 kHz", "14.4 kHz", "14.6 kHz", "14.7 kHz", "14.9 kHz", "15.1 kHz", "15.2 kHz", "15.4 kHz", "15.6 kHz", "15.8 kHz", "15.9 kHz", "16.1 kHz", "16.3 kHz", "16.5 kHz", "16.6 kHz", "16.8 kHz", "17.0 kHz", "17.1 kHz", "17.3 kHz", "17.5 kHz", "17.7 kHz", "17.8 kHz", "18.0 kHz", "18.2 kHz", "18.4 kHz", "18.5 kHz", "18.7 kHz", "18.9 kHz", "19.1 kHz", "19.2 kHz", "19.4 kHz", "19.6 kHz", "19.7 kHz", "19.9 kHz", "20.1 kHz", "20.3 kHz", "20.4 kHz", "20.6 kHz", "20.8 kHz", "21.0 kHz", "21.1 kHz", "21.3 kHz", "21.5 kHz", "21.7 kHz", "21.8 kHz", "22.0 kHz"] },
  3003: { unit: "% noise", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  3005: { unit: "%", values: ["0.0%", "0.4%", "0.8%", "1.2%", "1.6%", "2.0%", "2.4%", "2.8%", "3.1%", "3.5%", "3.9%", "4.3%", "4.7%", "5.1%", "5.5%", "5.9%", "6.3%", "6.7%", "7.1%", "7.5%", "7.9%", "8.3%", "8.7%", "9.1%", "9.4%", "9.8%", "10%", "11%", "11%", "11%", "12%", "12%", "13%", "13%", "13%", "14%", "14%", "15%", "15%", "15%", "16%", "16%", "17%", "17%", "17%", "18%", "18%", "19%", "19%", "19%", "20%", "20%", "20%", "21%", "21%", "22%", "22%", "22%", "23%", "23%", "24%", "24%", "24%", "25%", "25%", "26%", "26%", "26%", "27%", "27%", "28%", "28%", "28%", "29%", "29%", "30%", "30%", "30%", "31%", "31%", "31%", "32%", "32%", "33%", "33%", "33%", "34%", "34%", "35%", "35%", "35%", "36%", "36%", "37%", "37%", "37%", "38%", "38%", "39%", "39%", "39%", "40%", "40%", "41%", "41%", "41%", "42%", "42%", "43%", "43%", "43%", "44%", "44%", "44%", "45%", "45%", "46%", "46%", "46%", "47%", "47%", "48%", "48%", "48%", "49%", "49%", "50%", "50%"] },
  3006: { unit: "ms", values: ["0 ms", "2.9 ms", "4.3 ms", "4.3 ms", "5.8 ms", "7.2 ms", "8.7 ms", "10 ms", "12 ms", "13 ms", "14 ms", "14 ms", "16 ms", "17 ms", "19 ms", "20 ms", "22 ms", "23 ms", "25 ms", "28 ms", "29 ms", "30 ms", "32 ms", "33 ms", "35 ms", "36 ms", "39 ms", "41 ms", "42 ms", "43 ms", "46 ms", "48 ms", "51 ms", "52 ms", "54 ms", "57 ms", "58 ms", "61 ms", "62 ms", "65 ms", "68 ms", "70 ms", "72 ms", "75 ms", "78 ms", "81 ms", "84 ms", "86 ms", "88 ms", "93 ms", "96 ms", "99 ms", "101 ms", "104 ms", "109 ms", "112 ms", "115 ms", "119 ms", "123 ms", "126 ms", "130 ms", "135 ms", "139 ms", "144 ms", "148 ms", "152 ms", "158 ms", "162 ms", "168 ms", "173 ms", "178 ms", "184 ms", "190 ms", "197 ms", "203 ms", "210 ms", "216 ms", "223 ms", "231 ms", "239 ms", "246 ms", "255 ms", "264 ms", "274 ms", "283 ms", "293 ms", "304 ms", "315 ms", "328 ms", "339 ms", "352 ms", "367 ms", "381 ms", "396 ms", "412 ms", "429 ms", "448 ms", "468 ms", "489 ms", "512 ms", "536 ms", "563 ms", "590 ms", "621 ms", "654 ms", "690 ms", "729 ms", "773 ms", "822 ms", "876 ms", "935 ms", "1.00 s", "1.08 s", "1.17 s", "1.27 s", "1.38 s", "1.52 s", "1.69 s", "1.89 s", "2.15 s", "2.48 s", "2.91 s", "3.52 s", "4.44 s", "5.97 s", "9.02 s", "18.2 s", "∞"] },
  3007: { unit: "ms", values: ["1.45 ms", "13.0 ms", "24.6 ms", "36.2 ms", "49.3 ms", "60.9 ms", "73.9 ms", "85.5 ms", "98.6 ms", "112 ms", "125 ms", "139 ms", "152 ms", "167 ms", "181 ms", "196 ms", "210 ms", "225 ms", "241 ms", "257 ms", "273 ms", "289 ms", "304 ms", "322 ms", "339 ms", "357 ms", "374 ms", "393 ms", "412 ms", "431 ms", "449 ms", "470 ms", "490 ms", "510 ms", "531 ms", "552 ms", "574 ms", "597 ms", "621 ms", "644 ms", "668 ms", "693 ms", "718 ms", "744 ms", "770 ms", "797 ms", "825 ms", "853 ms", "882 ms", "912 ms", "942 ms", "974 ms", "1.01 s", "1.04 s", "1.07 s", "1.11 s", "1.14 s", "1.18 s", "1.22 s", "1.26 s", "1.30 s", "1.34 s", "1.38 s", "1.43 s", "1.47 s", "1.52 s", "1.57 s", "1.62 s", "1.67 s", "1.73 s", "1.78 s", "1.84 s", "1.90 s", "1.96 s", "2.03 s", "2.09 s", "2.16 s", "2.23 s", "2.31 s", "2.39 s", "2.47 s", "2.55 s", "2.64 s", "2.73 s", "2.83 s", "2.93 s", "3.04 s", "3.15 s", "3.27 s", "3.40 s", "3.53 s", "3.67 s", "3.81 s", "3.97 s", "4.13 s", "4.30 s", "4.49 s", "4.69 s", "4.90 s", "5.13 s", "5.37 s", "5.63 s", "5.91 s", "6.22 s", "6.55 s", "6.92 s", "7.32 s", "7.75 s", "8.24 s", "8.78 s", "9.38 s", "10.1 s", "10.8 s", "11.7 s", "12.7 s", "13.9 s", "15.3 s", "17.0 s", "19.0 s", "21.6 s", "24.8 s", "29.2 s", "35.4 s", "44.6 s", "59.9 s", "90.6 s", "183 s", "∞"] },
  3008: { unit: "hits", values: ["Off", "2 hits", "3 hits", "4 hits", "5 hits", "6 hits", "7 hits", "8 hits", "9 hits", "10 hits", "11 hits", "12 hits", "13 hits", "14 hits", "15 hits", "16 hits", "17 hits", "18 hits", "19 hits", "20 hits", "21 hits", "22 hits", "23 hits", "24 hits", "25 hits", "26 hits", "27 hits", "28 hits", "29 hits", "30 hits", "31 hits", "32 hits", "33 hits", "34 hits", "35 hits", "36 hits", "37 hits", "38 hits", "39 hits", "40 hits", "41 hits", "42 hits", "43 hits", "44 hits", "45 hits", "46 hits", "47 hits", "48 hits", "49 hits", "50 hits", "51 hits", "52 hits", "53 hits", "54 hits", "55 hits", "56 hits", "57 hits", "58 hits", "59 hits", "60 hits", "61 hits", "62 hits", "63 hits", "64 hits", "65 hits", "66 hits", "67 hits", "68 hits", "69 hits", "70 hits", "71 hits", "72 hits", "73 hits", "74 hits", "75 hits", "76 hits", "77 hits", "78 hits", "79 hits", "80 hits", "81 hits", "82 hits", "83 hits", "84 hits", "85 hits", "86 hits", "87 hits", "88 hits", "89 hits", "90 hits", "91 hits", "92 hits", "93 hits", "94 hits", "95 hits", "96 hits", "97 hits", "98 hits", "99 hits", "100 hits", "101 hits", "102 hits", "103 hits", "104 hits", "105 hits", "106 hits", "107 hits", "108 hits", "109 hits", "110 hits", "111 hits", "112 hits", "113 hits", "114 hits", "115 hits", "116 hits", "117 hits", "118 hits", "119 hits", "120 hits", "121 hits", "122 hits", "123 hits", "124 hits", "125 hits", "126 hits", "127 hits", "128 hits"] },
  3009: { unit: "%", values: ["−100%", "−98%", "−97%", "−95%", "−94%", "−92%", "−91%", "−89%", "−87%", "−86%", "−84%", "−83%", "−81%", "−79%", "−78%", "−76%", "−75%", "−73%", "−72%", "−70%", "−68%", "−67%", "−65%", "−64%", "−62%", "−61%", "−59%", "−57%", "−56%", "−54%", "−53%", "−51%", "−50%", "−48%", "−46%", "−45%", "−43%", "−42%", "−40%", "−39%", "−37%", "−35%", "−34%", "−32%", "−31%", "−29%", "−28%", "−26%", "−24%", "−23%", "−21%", "−20%", "−18%", "−17%", "−15%", "−13%", "−12%", "−10%", "−9%", "−7%", "−6%", "−4%", "−2%", "−1%", "+1%", "+2%", "+4%", "+6%", "+7%", "+9%", "+10%", "+12%", "+13%", "+15%", "+17%", "+18%", "+20%", "+21%", "+23%", "+24%", "+26%", "+28%", "+29%", "+31%", "+32%", "+34%", "+35%", "+37%", "+39%", "+40%", "+42%", "+43%", "+45%", "+46%", "+48%", "+50%", "+51%", "+53%", "+54%", "+56%", "+57%", "+59%", "+61%", "+62%", "+64%", "+65%", "+67%", "+68%", "+70%", "+72%", "+73%", "+75%", "+76%", "+78%", "+79%", "+81%", "+83%", "+84%", "+86%", "+87%", "+89%", "+91%", "+92%", "+94%", "+95%", "+97%", "+98%", "+100%"] },
  3010: { unit: "ms", values: ["1.45 ms", "2.90 ms", "4.35 ms", "4.35 ms", "5.80 ms", "7.25 ms", "8.70 ms", "10.1 ms", "11.6 ms", "13.0 ms", "14.5 ms", "14.5 ms", "15.9 ms", "17.4 ms", "18.8 ms", "20.3 ms", "21.7 ms", "23.2 ms", "24.6 ms", "27.5 ms", "29.0 ms", "30.4 ms", "31.9 ms", "33.3 ms", "34.8 ms", "36.2 ms", "39.1 ms", "40.6 ms", "42.0 ms", "43.5 ms", "46.4 ms", "47.8 ms", "50.7 ms", "52.2 ms", "53.6 ms", "56.5 ms", "58.0 ms", "60.9 ms", "62.3 ms", "65.2 ms", "68.1 ms", "69.6 ms", "72.5 ms", "75.4 ms", "78.3 ms", "81.2 ms", "84.1 ms", "85.5 ms", "88.4 ms", "92.8 ms", "95.7 ms", "98.6 ms", "101 ms", "104 ms", "109 ms", "112 ms", "115 ms", "119 ms", "123 ms", "126 ms", "130 ms", "135 ms", "139 ms", "144 ms", "148 ms", "152 ms", "158 ms", "162 ms", "168 ms", "173 ms", "178 ms", "184 ms", "190 ms", "197 ms", "203 ms", "210 ms", "216 ms", "223 ms", "231 ms", "239 ms", "246 ms", "255 ms", "264 ms", "274 ms", "283 ms", "293 ms", "304 ms", "315 ms", "328 ms", "339 ms", "352 ms", "367 ms", "381 ms", "396 ms", "412 ms", "429 ms", "448 ms", "468 ms", "489 ms", "512 ms", "536 ms", "563 ms", "590 ms", "621 ms", "654 ms", "690 ms", "729 ms", "773 ms", "822 ms", "876 ms", "935 ms", "1.00 s", "1.08 s", "1.17 s", "1.27 s", "1.38 s", "1.52 s", "1.69 s", "1.89 s", "2.15 s", "2.48 s", "2.91 s", "3.52 s", "4.44 s", "5.97 s", "9.02 s", "18.2 s", "∞"] },
  3011: { unit: "%", values: ["−100%", "−98%", "−97%", "−95%", "−94%", "−92%", "−91%", "−89%", "−87%", "−86%", "−84%", "−83%", "−81%", "−80%", "−78%", "−76%", "−75%", "−73%", "−72%", "−70%", "−69%", "−67%", "−65%", "−64%", "−62%", "−61%", "−59%", "−57%", "−56%", "−54%", "−53%", "−51%", "−50%", "−48%", "−46%", "−45%", "−43%", "−42%", "−40%", "−39%", "−37%", "−35%", "−34%", "−32%", "−31%", "−29%", "−28%", "−26%", "−24%", "−23%", "−21%", "−20%", "−18%", "−17%", "−15%", "−13%", "−12%", "−10%", "−9%", "−7%", "−6%", "−4%", "−2%", "−1%", "+1%", "+2%", "+4%", "+6%", "+7%", "+9%", "+10%", "+12%", "+13%", "+15%", "+17%", "+18%", "+20%", "+21%", "+23%", "+24%", "+26%", "+28%", "+29%", "+31%", "+32%", "+34%", "+35%", "+37%", "+39%", "+40%", "+42%", "+43%", "+45%", "+46%", "+48%", "+50%", "+51%", "+53%", "+54%", "+56%", "+57%", "+59%", "+61%", "+62%", "+64%", "+65%", "+67%", "+69%", "+70%", "+72%", "+73%", "+75%", "+76%", "+78%", "+80%", "+81%", "+83%", "+84%", "+86%", "+87%", "+89%", "+91%", "+92%", "+94%", "+95%", "+97%", "+98%", "+100%"] },
  3012: { unit: "st", values: ["0.0 st", "+0.0 st", "+0.1 st", "+0.3 st", "+0.5 st", "+0.8 st", "+1.2 st", "+1.6 st", "+2.1 st", "+2.6 st", "+3.1 st", "+3.7 st", "+4.4 st", "+5.0 st", "+5.7 st", "+6.4 st", "+7.1 st", "+7.8 st", "+8.6 st", "+9.4 st", "+10.1 st", "+10.9 st", "+11.7 st", "+12.4 st", "+13.2 st", "+14.0 st", "+14.7 st", "+15.5 st", "+16.2 st", "+17.0 st", "+17.7 st", "+18.5 st", "+19.2 st", "+19.9 st", "+20.6 st", "+21.3 st", "+22.0 st", "+22.7 st", "+23.4 st", "+24.1 st", "+24.7 st", "+25.4 st", "+26.0 st", "+26.7 st", "+27.3 st", "+27.9 st", "+28.5 st", "+29.1 st", "+29.7 st", "+30.3 st", "+30.9 st", "+31.5 st", "+32.0 st", "+32.6 st", "+33.1 st", "+33.7 st", "+34.2 st", "+34.8 st", "+35.3 st", "+35.8 st", "+36.3 st", "+36.8 st", "+37.3 st", "+37.8 st", "+38.3 st", "+38.8 st", "+39.2 st", "+39.7 st", "+40.2 st", "+40.6 st", "+41.1 st", "+41.5 st", "+42.0 st", "+42.4 st", "+42.8 st", "+43.2 st", "+43.7 st", "+44.1 st", "+44.5 st", "+44.9 st", "+45.3 st", "+45.7 st", "+46.1 st", "+46.5 st", "+46.9 st", "+47.3 st", "+47.6 st", "+48.0 st", "+48.4 st", "+48.8 st", "+49.1 st", "+49.5 st", "+49.8 st", "+50.2 st", "+50.5 st", "+50.9 st", "+51.2 st", "+51.6 st", "+51.9 st", "+52.2 st", "+52.6 st", "+52.9 st", "+53.2 st", "+53.6 st", "+53.9 st", "+54.2 st", "+54.5 st", "+54.8 st", "+55.1 st", "+55.4 st", "+55.7 st", "+56.0 st", "+56.3 st", "+56.6 st", "+56.9 st", "+57.2 st", "+57.5 st", "+57.8 st", "+58.1 st", "+58.4 st", "+58.6 st", "+58.9 st", "+59.2 st", "+59.5 st", "+59.7 st", "+60.0 st", "+60.3 st", "+60.5 st"] },
  3014: { unit: "%", values: ["±0%", "±1%", "±2%", "±2%", "±3%", "±4%", "±5%", "±6%", "±6%", "±7%", "±8%", "±9%", "±9%", "±10%", "±11%", "±12%", "±13%", "±13%", "±14%", "±15%", "±16%", "±17%", "±17%", "±18%", "±19%", "±20%", "±20%", "±21%", "±22%", "±23%", "±24%", "±24%", "±25%", "±26%", "±27%", "±28%", "±28%", "±29%", "±30%", "±31%", "±31%", "±32%", "±33%", "±34%", "±35%", "±35%", "±36%", "±37%", "±38%", "±39%", "±39%", "±40%", "±41%", "±42%", "±43%", "±43%", "±44%", "±45%", "±46%", "±46%", "±47%", "±48%", "±49%", "±50%", "±50%", "±51%", "±52%", "±53%", "±54%", "±54%", "±55%", "±56%", "±57%", "±57%", "±58%", "±59%", "±60%", "±61%", "±61%", "±62%", "±63%", "±64%", "±65%", "±65%", "±66%", "±67%", "±68%", "±69%", "±69%", "±70%", "±71%", "±72%", "±72%", "±73%", "±74%", "±75%", "±76%", "±76%", "±77%", "±78%", "±79%", "±80%", "±80%", "±81%", "±82%", "±83%", "±83%", "±84%", "±85%", "±86%", "±87%", "±87%", "±88%", "±89%", "±90%", "±91%", "±91%", "±92%", "±93%", "±94%", "±94%", "±95%", "±96%", "±97%", "±98%", "±98%", "±99%", "±100%"] },
  3017: { unit: "%", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  3018: { unit: "x", values: ["0.25x", "0.28x", "0.31x", "0.34x", "0.37x", "0.40x", "0.43x", "0.46x", "0.49x", "0.52x", "0.54x", "0.57x", "0.60x", "0.63x", "0.66x", "0.69x", "0.72x", "0.75x", "0.78x", "0.81x", "0.84x", "0.87x", "0.90x", "0.93x", "0.96x", "0.99x", "1.02x", "1.05x", "1.08x", "1.11x", "1.13x", "1.16x", "1.19x", "1.22x", "1.25x", "1.28x", "1.31x", "1.34x", "1.37x", "1.40x", "1.43x", "1.46x", "1.49x", "1.52x", "1.55x", "1.58x", "1.61x", "1.64x", "1.67x", "1.70x", "1.72x", "1.75x", "1.78x", "1.81x", "1.84x", "1.87x", "1.90x", "1.93x", "1.96x", "1.99x", "2.02x", "2.05x", "2.08x", "2.11x", "2.14x", "2.17x", "2.20x", "2.23x", "2.26x", "2.29x", "2.31x", "2.34x", "2.37x", "2.40x", "2.43x", "2.46x", "2.49x", "2.52x", "2.55x", "2.58x", "2.61x", "2.64x", "2.67x", "2.70x", "2.73x", "2.76x", "2.79x", "2.82x", "2.85x", "2.88x", "2.90x", "2.93x", "2.96x", "2.99x", "3.02x", "3.05x", "3.08x", "3.11x", "3.14x", "3.17x", "3.20x", "3.23x", "3.26x", "3.29x", "3.32x", "3.35x", "3.38x", "3.41x", "3.44x", "3.47x", "3.49x", "3.52x", "3.55x", "3.58x", "3.61x", "3.64x", "3.67x", "3.70x", "3.73x", "3.76x", "3.79x", "3.82x", "3.85x", "3.88x", "3.91x", "3.94x", "3.97x", "4.00x"] },
  3019: { unit: "Hz", values: ["0 Hz", "8.30 Hz", "16.7 Hz", "25.3 Hz", "34.0 Hz", "42.8 Hz", "51.8 Hz", "60.9 Hz", "70.1 Hz", "79.5 Hz", "89.0 Hz", "98.7 Hz", "109 Hz", "119 Hz", "129 Hz", "139 Hz", "150 Hz", "160 Hz", "171 Hz", "182 Hz", "194 Hz", "205 Hz", "217 Hz", "229 Hz", "241 Hz", "253 Hz", "266 Hz", "279 Hz", "292 Hz", "305 Hz", "318 Hz", "332 Hz", "346 Hz", "361 Hz", "375 Hz", "390 Hz", "406 Hz", "421 Hz", "437 Hz", "453 Hz", "470 Hz", "487 Hz", "504 Hz", "522 Hz", "540 Hz", "558 Hz", "577 Hz", "596 Hz", "616 Hz", "636 Hz", "657 Hz", "678 Hz", "700 Hz", "722 Hz", "745 Hz", "768 Hz", "792 Hz", "817 Hz", "842 Hz", "868 Hz", "895 Hz", "922 Hz", "950 Hz", "979 Hz", "1.01 kHz", "1.04 kHz", "1.07 kHz", "1.10 kHz", "1.14 kHz", "1.17 kHz", "1.21 kHz", "1.24 kHz", "1.28 kHz", "1.32 kHz", "1.36 kHz", "1.40 kHz", "1.45 kHz", "1.49 kHz", "1.54 kHz", "1.58 kHz", "1.63 kHz", "1.69 kHz", "1.74 kHz", "1.80 kHz", "1.85 kHz", "1.91 kHz", "1.98 kHz", "2.04 kHz", "2.11 kHz", "2.18 kHz", "2.26 kHz", "2.33 kHz", "2.42 kHz", "2.50 kHz", "2.59 kHz", "2.69 kHz", "2.79 kHz", "2.89 kHz", "3.00 kHz", "3.12 kHz", "3.24 kHz", "3.37 kHz", "3.51 kHz", "3.66 kHz", "3.82 kHz", "3.99 kHz", "4.17 kHz", "4.37 kHz", "4.58 kHz", "4.80 kHz", "5.05 kHz", "5.32 kHz", "5.61 kHz", "5.93 kHz", "6.28 kHz", "6.66 kHz", "7.09 kHz", "7.57 kHz", "8.11 kHz", "8.73 kHz", "9.43 kHz", "10.2 kHz", "11.2 kHz", "12.3 kHz", "13.6 kHz", "15.2 kHz", "17.2 kHz", "19.8 kHz"] },
  3020: { unit: "Q", values: ["Q 0.50", "Q 0.50", "Q 0.51", "Q 0.51", "Q 0.52", "Q 0.52", "Q 0.52", "Q 0.53", "Q 0.53", "Q 0.54", "Q 0.54", "Q 0.55", "Q 0.55", "Q 0.56", "Q 0.56", "Q 0.57", "Q 0.57", "Q 0.58", "Q 0.58", "Q 0.59", "Q 0.59", "Q 0.60", "Q 0.60", "Q 0.61", "Q 0.62", "Q 0.62", "Q 0.63", "Q 0.64", "Q 0.64", "Q 0.65", "Q 0.65", "Q 0.66", "Q 0.67", "Q 0.68", "Q 0.68", "Q 0.69", "Q 0.70", "Q 0.71", "Q 0.71", "Q 0.72", "Q 0.73", "Q 0.74", "Q 0.75", "Q 0.76", "Q 0.77", "Q 0.77", "Q 0.78", "Q 0.79", "Q 0.80", "Q 0.81", "Q 0.82", "Q 0.84", "Q 0.85", "Q 0.86", "Q 0.87", "Q 0.88", "Q 0.89", "Q 0.91", "Q 0.92", "Q 0.93", "Q 0.95", "Q 0.96", "Q 0.98", "Q 0.99", "Q 1.01", "Q 1.02", "Q 1.04", "Q 1.06", "Q 1.08", "Q 1.09", "Q 1.11", "Q 1.13", "Q 1.15", "Q 1.18", "Q 1.20", "Q 1.22", "Q 1.25", "Q 1.27", "Q 1.30", "Q 1.32", "Q 1.35", "Q 1.38", "Q 1.41", "Q 1.44", "Q 1.48", "Q 1.51", "Q 1.55", "Q 1.59", "Q 1.63", "Q 1.67", "Q 1.72", "Q 1.76", "Q 1.81", "Q 1.87", "Q 1.92", "Q 1.98", "Q 2.05", "Q 2.12", "Q 2.19", "Q 2.27", "Q 2.35", "Q 2.44", "Q 2.54", "Q 2.65", "Q 2.76", "Q 2.89", "Q 3.02", "Q 3.17", "Q 3.34", "Q 3.53", "Q 3.74", "Q 3.97", "Q 4.23", "Q 4.54", "Q 4.88", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25"] },
  3022: { unit: "dB", values: ["−8.0 dB", "−8.0 dB", "−7.9 dB", "−7.9 dB", "−7.8 dB", "−7.8 dB", "−7.7 dB", "−7.6 dB", "−7.5 dB", "−7.3 dB", "−7.2 dB", "−7.0 dB", "−6.9 dB", "−6.7 dB", "−6.5 dB", "−6.3 dB", "−6.1 dB", "−5.9 dB", "−5.7 dB", "−5.4 dB", "−5.2 dB", "−5.0 dB", "−4.7 dB", "−4.5 dB", "−4.2 dB", "−4.0 dB", "−3.7 dB", "−3.5 dB", "−3.2 dB", "−2.9 dB", "−2.7 dB", "−2.4 dB", "−2.1 dB", "−1.9 dB", "−1.6 dB", "−1.4 dB", "−1.1 dB", "−0.8 dB", "−0.6 dB", "−0.3 dB", "−0.0 dB", "+0.2 dB", "+0.5 dB", "+0.7 dB", "+1.0 dB", "+1.2 dB", "+1.5 dB", "+1.7 dB", "+2.0 dB", "+2.2 dB", "+2.5 dB", "+2.7 dB", "+3.0 dB", "+3.2 dB", "+3.4 dB", "+3.7 dB", "+3.9 dB", "+4.1 dB", "+4.4 dB", "+4.6 dB", "+4.8 dB", "+5.0 dB", "+5.2 dB", "+5.5 dB", "+5.7 dB", "+5.9 dB", "+6.1 dB", "+6.3 dB", "+6.5 dB", "+6.7 dB", "+6.9 dB", "+7.1 dB", "+7.3 dB", "+7.5 dB", "+7.7 dB", "+7.9 dB", "+8.1 dB", "+8.3 dB", "+8.5 dB", "+8.7 dB", "+8.9 dB", "+9.1 dB", "+9.3 dB", "+9.4 dB", "+9.6 dB", "+9.8 dB", "+10.0 dB", "+10.1 dB", "+10.3 dB", "+10.5 dB", "+10.7 dB", "+10.8 dB", "+11.0 dB", "+11.2 dB", "+11.3 dB", "+11.5 dB", "+11.7 dB", "+11.8 dB", "+12.0 dB", "+12.1 dB", "+12.3 dB", "+12.5 dB", "+12.6 dB", "+12.8 dB", "+12.9 dB", "+13.1 dB", "+13.2 dB", "+13.4 dB", "+13.5 dB", "+13.7 dB", "+13.8 dB", "+14.0 dB", "+14.1 dB", "+14.2 dB", "+14.4 dB", "+14.5 dB", "+14.7 dB", "+14.8 dB", "+14.9 dB", "+15.1 dB", "+15.2 dB", "+15.3 dB", "+15.5 dB", "+15.6 dB", "+15.7 dB", "+15.9 dB", "+16.0 dB", "+16.1 dB"] },
  3023: { unit: "Hz", values: ["2.9 h", "22 min", "6 min", "3 min", "0.012 Hz", "0.021 Hz", "0.033 Hz", "0.049 Hz", "0.070 Hz", "0.095 Hz", "0.13 Hz", "0.16 Hz", "0.21 Hz", "0.26 Hz", "0.32 Hz", "0.39 Hz", "0.47 Hz", "0.56 Hz", "0.65 Hz", "0.76 Hz", "0.88 Hz", "1.02 Hz", "1.16 Hz", "1.32 Hz", "1.49 Hz", "1.68 Hz", "1.88 Hz", "2.09 Hz", "2.33 Hz", "2.57 Hz", "2.84 Hz", "3.13 Hz", "3.43 Hz", "3.75 Hz", "4.09 Hz", "4.45 Hz", "4.83 Hz", "5.23 Hz", "5.66 Hz", "6.10 Hz", "6.57 Hz", "7.07 Hz", "7.58 Hz", "8.12 Hz", "8.69 Hz", "9.28 Hz", "9.90 Hz", "10.5 Hz", "11.2 Hz", "11.9 Hz", "12.7 Hz", "13.4 Hz", "14.2 Hz", "15.0 Hz", "15.9 Hz", "16.7 Hz", "17.7 Hz", "18.6 Hz", "19.6 Hz", "20.6 Hz", "21.6 Hz", "22.7 Hz", "23.8 Hz", "25.0 Hz", "26.2 Hz", "27.4 Hz", "28.7 Hz", "30.0 Hz", "31.3 Hz", "32.7 Hz", "34.1 Hz", "35.6 Hz", "37.1 Hz", "38.6 Hz", "40.2 Hz", "41.9 Hz", "43.5 Hz", "45.3 Hz", "47.0 Hz", "48.8 Hz", "50.7 Hz", "52.6 Hz", "54.5 Hz", "56.5 Hz", "58.6 Hz", "60.7 Hz", "62.8 Hz", "65.0 Hz", "67.2 Hz", "69.5 Hz", "71.9 Hz", "74.3 Hz", "76.7 Hz", "79.2 Hz", "81.8 Hz", "84.4 Hz", "87.0 Hz", "89.8 Hz", "92.5 Hz", "95.4 Hz", "98.3 Hz", "101 Hz", "104 Hz", "107 Hz", "110 Hz", "114 Hz", "117 Hz", "120 Hz", "124 Hz", "127 Hz", "130 Hz", "134 Hz", "138 Hz", "141 Hz", "145 Hz", "149 Hz", "153 Hz", "157 Hz", "161 Hz", "165 Hz", "169 Hz", "173 Hz", "177 Hz", "182 Hz", "186 Hz", "191 Hz", "195 Hz", "200 Hz"] },
  3025: { unit: "%", values: ["±0%", "±1%", "±2%", "±2%", "±3%", "±4%", "±5%", "±6%", "±6%", "±7%", "±8%", "±9%", "±9%", "±10%", "±11%", "±12%", "±13%", "±13%", "±14%", "±15%", "±16%", "±17%", "±17%", "±18%", "±19%", "±20%", "±20%", "±21%", "±22%", "±23%", "±24%", "±24%", "±25%", "±26%", "±27%", "±28%", "±28%", "±29%", "±30%", "±31%", "±31%", "±32%", "±33%", "±34%", "±35%", "±35%", "±36%", "±37%", "±38%", "±39%", "±39%", "±40%", "±41%", "±42%", "±43%", "±43%", "±44%", "±45%", "±46%", "±46%", "±47%", "±48%", "±49%", "±50%", "±50%", "±51%", "±52%", "±53%", "±54%", "±54%", "±55%", "±56%", "±57%", "±57%", "±58%", "±59%", "±60%", "±61%", "±61%", "±62%", "±63%", "±64%", "±65%", "±65%", "±66%", "±67%", "±68%", "±69%", "±69%", "±70%", "±71%", "±72%", "±72%", "±73%", "±74%", "±75%", "±76%", "±76%", "±77%", "±78%", "±79%", "±80%", "±80%", "±81%", "±82%", "±83%", "±83%", "±84%", "±85%", "±86%", "±87%", "±87%", "±88%", "±89%", "±90%", "±91%", "±91%", "±92%", "±93%", "±94%", "±94%", "±95%", "±96%", "±97%", "±98%", "±98%", "±99%", "±100%"] },
  3028: { unit: "deg", values: ["0°", "3°", "6°", "9°", "11°", "14°", "17°", "20°", "23°", "26°", "28°", "31°", "34°", "37°", "40°", "43°", "45°", "48°", "51°", "54°", "57°", "60°", "62°", "65°", "68°", "71°", "74°", "77°", "79°", "82°", "85°", "88°", "91°", "94°", "96°", "99°", "102°", "105°", "108°", "111°", "113°", "116°", "119°", "122°", "125°", "128°", "130°", "133°", "136°", "139°", "142°", "145°", "147°", "150°", "153°", "156°", "159°", "162°", "164°", "167°", "170°", "173°", "176°", "179°", "181°", "184°", "187°", "190°", "193°", "196°", "198°", "201°", "204°", "207°", "210°", "213°", "215°", "218°", "221°", "224°", "227°", "230°", "232°", "235°", "238°", "241°", "244°", "247°", "249°", "252°", "255°", "258°", "261°", "264°", "266°", "269°", "272°", "275°", "278°", "281°", "283°", "286°", "289°", "292°", "295°", "298°", "300°", "303°", "306°", "309°", "312°", "315°", "317°", "320°", "323°", "326°", "329°", "332°", "334°", "337°", "340°", "343°", "346°", "349°", "351°", "354°", "357°", "360°"] },
  3030: { unit: "dB", values: ["−∞ dB", "−42.1 dB", "−36.1 dB", "−32.5 dB", "−30.0 dB", "−28.1 dB", "−26.5 dB", "−25.2 dB", "−24.0 dB", "−23.0 dB", "−22.1 dB", "−21.2 dB", "−20.5 dB", "−19.8 dB", "−19.2 dB", "−18.6 dB", "−18.0 dB", "−17.5 dB", "−17.0 dB", "−16.5 dB", "−16.1 dB", "−15.6 dB", "−15.2 dB", "−14.8 dB", "−14.5 dB", "−14.1 dB", "−13.8 dB", "−13.4 dB", "−13.1 dB", "−12.8 dB", "−12.5 dB", "−12.2 dB", "−12.0 dB", "−11.7 dB", "−11.4 dB", "−11.2 dB", "−11.0 dB", "−10.7 dB", "−10.5 dB", "−10.3 dB", "−10.0 dB", "−9.8 dB", "−9.6 dB", "−9.4 dB", "−9.2 dB", "−9.0 dB", "−8.8 dB", "−8.6 dB", "−8.5 dB", "−8.3 dB", "−8.1 dB", "−7.9 dB", "−7.8 dB", "−7.6 dB", "−7.4 dB", "−7.3 dB", "−7.1 dB", "−7.0 dB", "−6.8 dB", "−6.7 dB", "−6.5 dB", "−6.4 dB", "−6.2 dB", "−6.1 dB", "−6.0 dB", "−5.8 dB", "−5.7 dB", "−5.6 dB", "−5.4 dB", "−5.3 dB", "−5.2 dB", "−5.1 dB", "−4.9 dB", "−4.8 dB", "−4.7 dB", "−4.6 dB", "−4.5 dB", "−4.3 dB", "−4.2 dB", "−4.1 dB", "−4.0 dB", "−3.9 dB", "−3.8 dB", "−3.7 dB", "−3.6 dB", "−3.5 dB", "−3.4 dB", "−3.3 dB", "−3.2 dB", "−3.1 dB", "−3.0 dB", "−2.9 dB", "−2.8 dB", "−2.7 dB", "−2.6 dB", "−2.5 dB", "−2.4 dB", "−2.3 dB", "−2.3 dB", "−2.2 dB", "−2.1 dB", "−2.0 dB", "−1.9 dB", "−1.8 dB", "−1.7 dB", "−1.7 dB", "−1.6 dB", "−1.5 dB", "−1.4 dB", "−1.3 dB", "−1.2 dB", "−1.2 dB", "−1.1 dB", "−1.0 dB", "−0.9 dB", "−0.9 dB", "−0.8 dB", "−0.7 dB", "−0.6 dB", "−0.6 dB", "−0.5 dB", "−0.4 dB", "−0.3 dB", "−0.3 dB", "−0.2 dB", "−0.1 dB", "−0.1 dB", "0.0 dB"] },
  3031: { unit: "L/R", values: ["L100%", "L98%", "L97%", "L95%", "L94%", "L92%", "L90%", "L89%", "L87%", "L86%", "L84%", "L83%", "L81%", "L79%", "L78%", "L76%", "L75%", "L73%", "L71%", "L70%", "L68%", "L67%", "L65%", "L63%", "L62%", "L60%", "L59%", "L57%", "L56%", "L54%", "L52%", "L51%", "L49%", "L48%", "L46%", "L44%", "L43%", "L41%", "L40%", "L38%", "L37%", "L35%", "L33%", "L32%", "L30%", "L29%", "L27%", "L25%", "L24%", "L22%", "L21%", "L19%", "L17%", "L16%", "L14%", "L13%", "L11%", "L10%", "L8%", "L6%", "L5%", "L3%", "L2%", "C", "R2%", "R3%", "R5%", "R6%", "R8%", "R9%", "R11%", "R13%", "R14%", "R16%", "R17%", "R19%", "R20%", "R22%", "R23%", "R25%", "R27%", "R28%", "R30%", "R31%", "R33%", "R34%", "R36%", "R38%", "R39%", "R41%", "R42%", "R44%", "R45%", "R47%", "R48%", "R50%", "R52%", "R53%", "R55%", "R56%", "R58%", "R59%", "R61%", "R63%", "R64%", "R66%", "R67%", "R69%", "R70%", "R72%", "R73%", "R75%", "R77%", "R78%", "R80%", "R81%", "R83%", "R84%", "R86%", "R88%", "R89%", "R91%", "R92%", "R94%", "R95%", "R97%", "R98%", "R100%"] },
  3032: { unit: "Hz", values: ["0 Hz", "61.8 Hz", "124 Hz", "188 Hz", "252 Hz", "317 Hz", "383 Hz", "450 Hz", "518 Hz", "586 Hz", "656 Hz", "727 Hz", "798 Hz", "871 Hz", "945 Hz", "1.02 kHz", "1.10 kHz", "1.17 kHz", "1.25 kHz", "1.33 kHz", "1.41 kHz", "1.49 kHz", "1.57 kHz", "1.66 kHz", "1.74 kHz", "1.83 kHz", "1.92 kHz", "2.01 kHz", "2.10 kHz", "2.19 kHz", "2.29 kHz", "2.38 kHz", "2.48 kHz", "2.58 kHz", "2.68 kHz", "2.78 kHz", "2.88 kHz", "2.99 kHz", "3.09 kHz", "3.20 kHz", "3.31 kHz", "3.43 kHz", "3.54 kHz", "3.66 kHz", "3.78 kHz", "3.90 kHz", "4.02 kHz", "4.15 kHz", "4.28 kHz", "4.41 kHz", "4.54 kHz", "4.67 kHz", "4.81 kHz", "4.95 kHz", "5.10 kHz", "5.24 kHz", "5.39 kHz", "5.55 kHz", "5.70 kHz", "5.86 kHz", "6.03 kHz", "6.19 kHz", "6.36 kHz", "6.53 kHz", "6.71 kHz", "6.89 kHz", "7.08 kHz", "7.27 kHz", "7.46 kHz", "7.66 kHz", "7.86 kHz", "8.07 kHz", "8.29 kHz", "8.50 kHz", "8.73 kHz", "8.96 kHz", "9.19 kHz", "9.43 kHz", "9.68 kHz", "9.94 kHz", "10.2 kHz", "10.5 kHz", "10.7 kHz", "11.0 kHz", "11.3 kHz", "11.6 kHz", "11.9 kHz", "12.2 kHz", "12.6 kHz", "12.9 kHz", "13.3 kHz", "13.6 kHz", "14.0 kHz", "14.4 kHz", "14.8 kHz", "15.2 kHz", "15.6 kHz", "16.0 kHz", "16.5 kHz", "17.0 kHz", "17.4 kHz", "18.0 kHz", "18.5 kHz", "19.0 kHz", "19.6 kHz", "20.2 kHz", "20.8 kHz", "21.4 kHz", "22.1 kHz", "22.8 kHz", "23.5 kHz", "24.3 kHz", "25.1 kHz", "25.9 kHz", "26.8 kHz", "27.7 kHz", "28.7 kHz", "29.7 kHz", "30.8 kHz", "32.0 kHz", "33.2 kHz", "34.5 kHz", "35.8 kHz", "37.3 kHz", "38.8 kHz", "40.5 kHz", "42.2 kHz", "44.1 kHz"] },
  3033: { unit: "dB", values: ["−0.1 dB", "+0.0 dB", "+0.1 dB", "+0.3 dB", "+0.4 dB", "+0.5 dB", "+0.7 dB", "+0.8 dB", "+1.0 dB", "+1.1 dB", "+1.2 dB", "+1.4 dB", "+1.5 dB", "+1.6 dB", "+1.8 dB", "+1.9 dB", "+2.1 dB", "+2.2 dB", "+2.3 dB", "+2.5 dB", "+2.6 dB", "+2.8 dB", "+2.9 dB", "+3.0 dB", "+3.2 dB", "+3.3 dB", "+3.5 dB", "+3.6 dB", "+3.8 dB", "+3.9 dB", "+4.0 dB", "+4.2 dB", "+4.3 dB", "+4.5 dB", "+4.6 dB", "+4.8 dB", "+4.9 dB", "+5.1 dB", "+5.2 dB", "+5.4 dB", "+5.5 dB", "+5.7 dB", "+5.8 dB", "+6.0 dB", "+6.1 dB", "+6.3 dB", "+6.4 dB", "+6.6 dB", "+6.8 dB", "+6.9 dB", "+7.1 dB", "+7.2 dB", "+7.4 dB", "+7.6 dB", "+7.7 dB", "+7.9 dB", "+8.1 dB", "+8.2 dB", "+8.4 dB", "+8.6 dB", "+8.7 dB", "+8.9 dB", "+9.1 dB", "+9.3 dB", "+9.5 dB", "+9.6 dB", "+9.8 dB", "+10.0 dB", "+10.2 dB", "+10.4 dB", "+10.6 dB", "+10.8 dB", "+11.0 dB", "+11.2 dB", "+11.4 dB", "+11.6 dB", "+11.8 dB", "+12.0 dB", "+12.2 dB", "+12.4 dB", "+12.7 dB", "+12.9 dB", "+13.1 dB", "+13.3 dB", "+13.6 dB", "+13.8 dB", "+14.1 dB", "+14.3 dB", "+14.6 dB", "+14.8 dB", "+15.1 dB", "+15.4 dB", "+15.6 dB", "+15.9 dB", "+16.2 dB", "+16.5 dB", "+16.8 dB", "+17.1 dB", "+17.5 dB", "+17.8 dB", "+18.1 dB", "+18.5 dB", "+18.9 dB", "+19.2 dB", "+19.6 dB", "+20.0 dB", "+20.5 dB", "+20.9 dB", "+21.4 dB", "+21.9 dB", "+22.4 dB", "+22.9 dB", "+23.5 dB", "+24.1 dB", "+24.7 dB", "+25.4 dB", "+26.1 dB", "+26.9 dB", "+27.8 dB", "+28.7 dB", "+29.8 dB", "+31.0 dB", "+32.3 dB", "+34.0 dB", "+35.9 dB", "+38.5 dB", "+42.0 dB", "+48.1 dB"] },
  4e3: { unit: "Hz", values: ["8.18 Hz", "8.66 Hz", "9.18 Hz", "9.72 Hz", "10.3 Hz", "10.9 Hz", "11.6 Hz", "12.2 Hz", "13.0 Hz", "13.8 Hz", "14.6 Hz", "15.4 Hz", "16.4 Hz", "17.3 Hz", "18.4 Hz", "19.4 Hz", "20.6 Hz", "21.8 Hz", "23.1 Hz", "24.5 Hz", "26.0 Hz", "27.5 Hz", "29.1 Hz", "30.9 Hz", "32.7 Hz", "34.6 Hz", "36.7 Hz", "38.9 Hz", "41.2 Hz", "43.7 Hz", "46.2 Hz", "49.0 Hz", "51.9 Hz", "55.0 Hz", "58.3 Hz", "61.7 Hz", "65.4 Hz", "69.3 Hz", "73.4 Hz", "77.8 Hz", "82.4 Hz", "87.3 Hz", "92.5 Hz", "98.0 Hz", "104 Hz", "110 Hz", "117 Hz", "123 Hz", "131 Hz", "139 Hz", "147 Hz", "156 Hz", "165 Hz", "175 Hz", "185 Hz", "196 Hz", "208 Hz", "220 Hz", "233 Hz", "247 Hz", "262 Hz", "277 Hz", "294 Hz", "311 Hz", "330 Hz", "349 Hz", "370 Hz", "392 Hz", "415 Hz", "440 Hz", "466 Hz", "494 Hz", "523 Hz", "554 Hz", "587 Hz", "622 Hz", "659 Hz", "698 Hz", "740 Hz", "784 Hz", "831 Hz", "880 Hz", "932 Hz", "988 Hz", "1.05 kHz", "1.11 kHz", "1.17 kHz", "1.24 kHz", "1.32 kHz", "1.40 kHz", "1.48 kHz", "1.57 kHz", "1.66 kHz", "1.76 kHz", "1.86 kHz", "1.98 kHz", "2.09 kHz", "2.22 kHz", "2.35 kHz", "2.49 kHz", "2.64 kHz", "2.79 kHz", "2.96 kHz", "3.14 kHz", "3.32 kHz", "3.52 kHz", "3.73 kHz", "3.95 kHz", "4.19 kHz", "4.43 kHz", "4.70 kHz", "4.98 kHz", "5.27 kHz", "5.59 kHz", "5.92 kHz", "6.27 kHz", "6.64 kHz", "7.04 kHz", "7.46 kHz", "7.90 kHz", "8.37 kHz", "8.87 kHz", "9.40 kHz", "9.96 kHz", "10.5 kHz", "11.2 kHz", "11.8 kHz", "12.5 kHz"] },
  4001: { unit: "ct", values: ["−52.3 ct", "−51.4 ct", "−50.6 ct", "−49.7 ct", "−48.9 ct", "−48.1 ct", "−47.2 ct", "−46.4 ct", "−45.6 ct", "−44.8 ct", "−43.9 ct", "−43.1 ct", "−42.3 ct", "−41.4 ct", "−40.6 ct", "−39.8 ct", "−38.9 ct", "−38.1 ct", "−37.3 ct", "−36.5 ct", "−35.6 ct", "−34.8 ct", "−34.0 ct", "−33.1 ct", "−32.3 ct", "−31.5 ct", "−30.7 ct", "−29.8 ct", "−29.0 ct", "−28.2 ct", "−27.4 ct", "−26.5 ct", "−25.7 ct", "−24.9 ct", "−24.1 ct", "−23.3 ct", "−22.4 ct", "−21.6 ct", "−20.8 ct", "−20.0 ct", "−19.2 ct", "−18.3 ct", "−17.5 ct", "−16.7 ct", "−15.9 ct", "−15.1 ct", "−14.2 ct", "−13.4 ct", "−12.6 ct", "−11.8 ct", "−11.0 ct", "−10.2 ct", "−9.3 ct", "−8.5 ct", "−7.7 ct", "−6.9 ct", "−6.1 ct", "−5.3 ct", "−4.5 ct", "−3.7 ct", "−2.8 ct", "−2.0 ct", "−1.2 ct", "−0.4 ct", "+0.4 ct", "+1.2 ct", "+2.0 ct", "+2.8 ct", "+3.6 ct", "+4.5 ct", "+5.3 ct", "+6.1 ct", "+6.9 ct", "+7.7 ct", "+8.5 ct", "+9.3 ct", "+10.1 ct", "+10.9 ct", "+11.7 ct", "+12.5 ct", "+13.3 ct", "+14.1 ct", "+14.9 ct", "+15.7 ct", "+16.5 ct", "+17.3 ct", "+18.1 ct", "+18.9 ct", "+19.7 ct", "+20.5 ct", "+21.3 ct", "+22.1 ct", "+22.9 ct", "+23.7 ct", "+24.5 ct", "+25.3 ct", "+26.1 ct", "+26.9 ct", "+27.7 ct", "+28.5 ct", "+29.3 ct", "+30.1 ct", "+30.9 ct", "+31.7 ct", "+32.5 ct", "+33.3 ct", "+34.1 ct", "+34.9 ct", "+35.7 ct", "+36.5 ct", "+37.3 ct", "+38.1 ct", "+38.9 ct", "+39.7 ct", "+40.5 ct", "+41.2 ct", "+42.0 ct", "+42.8 ct", "+43.6 ct", "+44.4 ct", "+45.2 ct", "+46.0 ct", "+46.8 ct", "+47.6 ct", "+48.4 ct", "+49.1 ct", "+49.9 ct", "+50.7 ct"] },
  4003: { unit: "%", values: ["0.0%", "0.4%", "0.8%", "1.2%", "1.6%", "2.0%", "2.4%", "2.8%", "3.1%", "3.5%", "3.9%", "4.3%", "4.7%", "5.1%", "5.5%", "5.9%", "6.3%", "6.7%", "7.1%", "7.5%", "7.9%", "8.3%", "8.7%", "9.1%", "9.4%", "9.8%", "10%", "11%", "11%", "11%", "12%", "12%", "13%", "13%", "13%", "14%", "14%", "15%", "15%", "15%", "16%", "16%", "17%", "17%", "17%", "18%", "18%", "19%", "19%", "19%", "20%", "20%", "20%", "21%", "21%", "22%", "22%", "22%", "23%", "23%", "24%", "24%", "24%", "25%", "25%", "26%", "26%", "26%", "27%", "27%", "28%", "28%", "28%", "29%", "29%", "30%", "30%", "30%", "31%", "31%", "31%", "32%", "32%", "33%", "33%", "33%", "34%", "34%", "35%", "35%", "35%", "36%", "36%", "37%", "37%", "37%", "38%", "38%", "39%", "39%", "39%", "40%", "40%", "41%", "41%", "41%", "42%", "42%", "43%", "43%", "43%", "44%", "44%", "44%", "45%", "45%", "46%", "46%", "46%", "47%", "47%", "48%", "48%", "48%", "49%", "49%", "50%", "50%"] },
  4004: { unit: "ms", values: ["0 ms", "2.9 ms", "4.3 ms", "4.3 ms", "5.8 ms", "7.2 ms", "8.7 ms", "10 ms", "12 ms", "13 ms", "14 ms", "14 ms", "16 ms", "17 ms", "19 ms", "20 ms", "22 ms", "23 ms", "25 ms", "28 ms", "29 ms", "30 ms", "32 ms", "33 ms", "35 ms", "36 ms", "39 ms", "41 ms", "42 ms", "43 ms", "46 ms", "48 ms", "51 ms", "52 ms", "54 ms", "57 ms", "58 ms", "61 ms", "62 ms", "65 ms", "68 ms", "70 ms", "72 ms", "75 ms", "78 ms", "81 ms", "84 ms", "86 ms", "88 ms", "93 ms", "96 ms", "99 ms", "101 ms", "104 ms", "109 ms", "112 ms", "115 ms", "119 ms", "123 ms", "126 ms", "130 ms", "135 ms", "139 ms", "144 ms", "148 ms", "152 ms", "158 ms", "162 ms", "168 ms", "173 ms", "178 ms", "184 ms", "190 ms", "197 ms", "203 ms", "210 ms", "216 ms", "223 ms", "231 ms", "239 ms", "246 ms", "255 ms", "264 ms", "274 ms", "283 ms", "293 ms", "304 ms", "315 ms", "328 ms", "339 ms", "352 ms", "367 ms", "381 ms", "396 ms", "412 ms", "429 ms", "448 ms", "468 ms", "489 ms", "512 ms", "536 ms", "563 ms", "590 ms", "621 ms", "654 ms", "690 ms", "729 ms", "773 ms", "822 ms", "876 ms", "935 ms", "1.00 s", "1.08 s", "1.17 s", "1.27 s", "1.38 s", "1.52 s", "1.69 s", "1.89 s", "2.15 s", "2.48 s", "2.91 s", "3.52 s", "4.44 s", "5.97 s", "9.02 s", "18.2 s", "∞"] },
  4005: { unit: "ms", values: ["1.45 ms", "13.0 ms", "24.6 ms", "36.2 ms", "49.3 ms", "60.9 ms", "73.9 ms", "85.5 ms", "98.6 ms", "112 ms", "125 ms", "139 ms", "152 ms", "167 ms", "181 ms", "196 ms", "210 ms", "225 ms", "241 ms", "257 ms", "273 ms", "289 ms", "304 ms", "322 ms", "339 ms", "357 ms", "374 ms", "393 ms", "412 ms", "431 ms", "449 ms", "470 ms", "490 ms", "510 ms", "531 ms", "552 ms", "574 ms", "597 ms", "621 ms", "644 ms", "668 ms", "693 ms", "718 ms", "744 ms", "770 ms", "797 ms", "825 ms", "853 ms", "882 ms", "912 ms", "942 ms", "974 ms", "1.01 s", "1.04 s", "1.07 s", "1.11 s", "1.14 s", "1.18 s", "1.22 s", "1.26 s", "1.30 s", "1.34 s", "1.38 s", "1.43 s", "1.47 s", "1.52 s", "1.57 s", "1.62 s", "1.67 s", "1.73 s", "1.78 s", "1.84 s", "1.90 s", "1.96 s", "2.03 s", "2.09 s", "2.16 s", "2.23 s", "2.31 s", "2.39 s", "2.47 s", "2.55 s", "2.64 s", "2.73 s", "2.83 s", "2.93 s", "3.04 s", "3.15 s", "3.27 s", "3.40 s", "3.53 s", "3.67 s", "3.81 s", "3.97 s", "4.13 s", "4.30 s", "4.49 s", "4.69 s", "4.90 s", "5.13 s", "5.37 s", "5.63 s", "5.91 s", "6.22 s", "6.55 s", "6.92 s", "7.32 s", "7.75 s", "8.24 s", "8.78 s", "9.38 s", "10.1 s", "10.8 s", "11.7 s", "12.7 s", "13.9 s", "15.3 s", "17.0 s", "19.0 s", "21.6 s", "24.8 s", "29.2 s", "35.4 s", "44.6 s", "59.9 s", "90.6 s", "183 s", "∞"] },
  4006: { unit: "hits", values: ["Off", "2 hits", "3 hits", "4 hits", "5 hits", "6 hits", "7 hits", "8 hits", "9 hits", "10 hits", "11 hits", "12 hits", "13 hits", "14 hits", "15 hits", "16 hits", "17 hits", "18 hits", "19 hits", "20 hits", "21 hits", "22 hits", "23 hits", "24 hits", "25 hits", "26 hits", "27 hits", "28 hits", "29 hits", "30 hits", "31 hits", "32 hits", "33 hits", "34 hits", "35 hits", "36 hits", "37 hits", "38 hits", "39 hits", "40 hits", "41 hits", "42 hits", "43 hits", "44 hits", "45 hits", "46 hits", "47 hits", "48 hits", "49 hits", "50 hits", "51 hits", "52 hits", "53 hits", "54 hits", "55 hits", "56 hits", "57 hits", "58 hits", "59 hits", "60 hits", "61 hits", "62 hits", "63 hits", "64 hits", "65 hits", "66 hits", "67 hits", "68 hits", "69 hits", "70 hits", "71 hits", "72 hits", "73 hits", "74 hits", "75 hits", "76 hits", "77 hits", "78 hits", "79 hits", "80 hits", "81 hits", "82 hits", "83 hits", "84 hits", "85 hits", "86 hits", "87 hits", "88 hits", "89 hits", "90 hits", "91 hits", "92 hits", "93 hits", "94 hits", "95 hits", "96 hits", "97 hits", "98 hits", "99 hits", "100 hits", "101 hits", "102 hits", "103 hits", "104 hits", "105 hits", "106 hits", "107 hits", "108 hits", "109 hits", "110 hits", "111 hits", "112 hits", "113 hits", "114 hits", "115 hits", "116 hits", "117 hits", "118 hits", "119 hits", "120 hits", "121 hits", "122 hits", "123 hits", "124 hits", "125 hits", "126 hits", "127 hits", "128 hits"] },
  4007: { unit: "%", values: ["−100%", "−98%", "−97%", "−95%", "−94%", "−92%", "−91%", "−89%", "−87%", "−86%", "−84%", "−83%", "−81%", "−79%", "−78%", "−76%", "−75%", "−73%", "−72%", "−70%", "−68%", "−67%", "−65%", "−64%", "−62%", "−61%", "−59%", "−57%", "−56%", "−54%", "−53%", "−51%", "−50%", "−48%", "−46%", "−45%", "−43%", "−42%", "−40%", "−39%", "−37%", "−35%", "−34%", "−32%", "−31%", "−29%", "−28%", "−26%", "−24%", "−23%", "−21%", "−20%", "−18%", "−17%", "−15%", "−13%", "−12%", "−10%", "−9%", "−7%", "−6%", "−4%", "−2%", "−1%", "+1%", "+2%", "+4%", "+6%", "+7%", "+9%", "+10%", "+12%", "+13%", "+15%", "+17%", "+18%", "+20%", "+21%", "+23%", "+24%", "+26%", "+28%", "+29%", "+31%", "+32%", "+34%", "+35%", "+37%", "+39%", "+40%", "+42%", "+43%", "+45%", "+46%", "+48%", "+50%", "+51%", "+53%", "+54%", "+56%", "+57%", "+59%", "+61%", "+62%", "+64%", "+65%", "+67%", "+68%", "+70%", "+72%", "+73%", "+75%", "+76%", "+78%", "+79%", "+81%", "+83%", "+84%", "+86%", "+87%", "+89%", "+91%", "+92%", "+94%", "+95%", "+97%", "+98%", "+100%"] },
  4009: { unit: "%", values: ["±0%", "±1%", "±2%", "±2%", "±3%", "±4%", "±5%", "±6%", "±6%", "±7%", "±8%", "±9%", "±9%", "±10%", "±11%", "±12%", "±13%", "±13%", "±14%", "±15%", "±16%", "±17%", "±17%", "±18%", "±19%", "±20%", "±20%", "±21%", "±22%", "±23%", "±24%", "±24%", "±25%", "±26%", "±27%", "±28%", "±28%", "±29%", "±30%", "±31%", "±31%", "±32%", "±33%", "±34%", "±35%", "±35%", "±36%", "±37%", "±38%", "±39%", "±39%", "±40%", "±41%", "±42%", "±43%", "±43%", "±44%", "±45%", "±46%", "±46%", "±47%", "±48%", "±49%", "±50%", "±50%", "±51%", "±52%", "±53%", "±54%", "±54%", "±55%", "±56%", "±57%", "±57%", "±58%", "±59%", "±60%", "±61%", "±61%", "±62%", "±63%", "±64%", "±65%", "±65%", "±66%", "±67%", "±68%", "±69%", "±69%", "±70%", "±71%", "±72%", "±72%", "±73%", "±74%", "±75%", "±76%", "±76%", "±77%", "±78%", "±79%", "±80%", "±80%", "±81%", "±82%", "±83%", "±83%", "±84%", "±85%", "±86%", "±87%", "±87%", "±88%", "±89%", "±90%", "±91%", "±91%", "±92%", "±93%", "±94%", "±94%", "±95%", "±96%", "±97%", "±98%", "±98%", "±99%", "±100%"] },
  4011: { unit: "Hz", values: ["8.2 Hz", "8.7 Hz", "9.2 Hz", "9.7 Hz", "10.3 Hz", "10.9 Hz", "11.6 Hz", "12.3 Hz", "13.0 Hz", "13.8 Hz", "14.6 Hz", "15.4 Hz", "16.4 Hz", "17.3 Hz", "18.4 Hz", "19.4 Hz", "20.6 Hz", "21.8 Hz", "23.1 Hz", "24.5 Hz", "26.0 Hz", "27.5 Hz", "29.1 Hz", "30.9 Hz", "32.7 Hz", "34.7 Hz", "36.7 Hz", "38.9 Hz", "41.2 Hz", "43.7 Hz", "46.3 Hz", "49.0 Hz", "51.9 Hz", "55.0 Hz", "58.3 Hz", "61.7 Hz", "65.4 Hz", "69.3 Hz", "73.4 Hz", "77.8 Hz", "82.4 Hz", "87.3 Hz", "92.5 Hz", "98.0 Hz", "104 Hz", "110 Hz", "117 Hz", "123 Hz", "131 Hz", "139 Hz", "147 Hz", "156 Hz", "165 Hz", "175 Hz", "185 Hz", "196 Hz", "208 Hz", "220 Hz", "233 Hz", "247 Hz", "262 Hz", "277 Hz", "294 Hz", "311 Hz", "330 Hz", "349 Hz", "370 Hz", "392 Hz", "415 Hz", "440 Hz", "466 Hz", "494 Hz", "523 Hz", "554 Hz", "587 Hz", "622 Hz", "659 Hz", "699 Hz", "740 Hz", "784 Hz", "831 Hz", "880 Hz", "933 Hz", "988 Hz", "1.05 kHz", "1.11 kHz", "1.17 kHz", "1.24 kHz", "1.32 kHz", "1.40 kHz", "1.48 kHz", "1.57 kHz", "1.66 kHz", "1.76 kHz", "1.87 kHz", "1.98 kHz", "2.09 kHz", "2.22 kHz", "2.35 kHz", "2.49 kHz", "2.64 kHz", "2.79 kHz", "2.96 kHz", "3.14 kHz", "3.32 kHz", "3.52 kHz", "3.73 kHz", "3.95 kHz", "4.19 kHz", "4.44 kHz", "4.70 kHz", "4.98 kHz", "5.28 kHz", "5.59 kHz", "5.92 kHz", "6.27 kHz", "6.65 kHz", "7.04 kHz", "7.46 kHz", "7.90 kHz", "8.37 kHz", "8.87 kHz", "9.40 kHz", "9.96 kHz", "10.55 kHz", "11.18 kHz", "11.84 kHz", "12.55 kHz"] },
  4012: { unit: "Hz", values: ["8.2 Hz", "8.7 Hz", "9.2 Hz", "9.7 Hz", "10.3 Hz", "10.9 Hz", "11.6 Hz", "12.3 Hz", "13.0 Hz", "13.8 Hz", "14.6 Hz", "15.4 Hz", "16.4 Hz", "17.3 Hz", "18.4 Hz", "19.4 Hz", "20.6 Hz", "21.8 Hz", "23.1 Hz", "24.5 Hz", "26.0 Hz", "27.5 Hz", "29.1 Hz", "30.9 Hz", "32.7 Hz", "34.7 Hz", "36.7 Hz", "38.9 Hz", "41.2 Hz", "43.7 Hz", "46.3 Hz", "49.0 Hz", "51.9 Hz", "55.0 Hz", "58.3 Hz", "61.7 Hz", "65.4 Hz", "69.3 Hz", "73.4 Hz", "77.8 Hz", "82.4 Hz", "87.3 Hz", "92.5 Hz", "98.0 Hz", "104 Hz", "110 Hz", "117 Hz", "123 Hz", "131 Hz", "139 Hz", "147 Hz", "156 Hz", "165 Hz", "175 Hz", "185 Hz", "196 Hz", "208 Hz", "220 Hz", "233 Hz", "247 Hz", "262 Hz", "277 Hz", "294 Hz", "311 Hz", "330 Hz", "349 Hz", "370 Hz", "392 Hz", "415 Hz", "440 Hz", "466 Hz", "494 Hz", "523 Hz", "554 Hz", "587 Hz", "622 Hz", "659 Hz", "699 Hz", "740 Hz", "784 Hz", "831 Hz", "880 Hz", "933 Hz", "988 Hz", "1.05 kHz", "1.11 kHz", "1.17 kHz", "1.24 kHz", "1.32 kHz", "1.40 kHz", "1.48 kHz", "1.57 kHz", "1.66 kHz", "1.76 kHz", "1.87 kHz", "1.98 kHz", "2.09 kHz", "2.22 kHz", "2.35 kHz", "2.49 kHz", "2.64 kHz", "2.79 kHz", "2.96 kHz", "3.14 kHz", "3.32 kHz", "3.52 kHz", "3.73 kHz", "3.95 kHz", "4.19 kHz", "4.44 kHz", "4.70 kHz", "4.98 kHz", "5.28 kHz", "5.59 kHz", "5.92 kHz", "6.27 kHz", "6.65 kHz", "7.04 kHz", "7.46 kHz", "7.90 kHz", "8.37 kHz", "8.87 kHz", "9.40 kHz", "9.96 kHz", "10.55 kHz", "11.18 kHz", "11.84 kHz", "12.55 kHz"] },
  4013: { unit: "%", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  4014: { unit: "%", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  4018: { unit: "%", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  4019: { unit: "x", values: ["0.25x", "0.28x", "0.31x", "0.34x", "0.37x", "0.40x", "0.43x", "0.46x", "0.49x", "0.52x", "0.54x", "0.57x", "0.60x", "0.63x", "0.66x", "0.69x", "0.72x", "0.75x", "0.78x", "0.81x", "0.84x", "0.87x", "0.90x", "0.93x", "0.96x", "0.99x", "1.02x", "1.05x", "1.08x", "1.11x", "1.13x", "1.16x", "1.19x", "1.22x", "1.25x", "1.28x", "1.31x", "1.34x", "1.37x", "1.40x", "1.43x", "1.46x", "1.49x", "1.52x", "1.55x", "1.58x", "1.61x", "1.64x", "1.67x", "1.70x", "1.72x", "1.75x", "1.78x", "1.81x", "1.84x", "1.87x", "1.90x", "1.93x", "1.96x", "1.99x", "2.02x", "2.05x", "2.08x", "2.11x", "2.14x", "2.17x", "2.20x", "2.23x", "2.26x", "2.29x", "2.31x", "2.34x", "2.37x", "2.40x", "2.43x", "2.46x", "2.49x", "2.52x", "2.55x", "2.58x", "2.61x", "2.64x", "2.67x", "2.70x", "2.73x", "2.76x", "2.79x", "2.82x", "2.85x", "2.88x", "2.90x", "2.93x", "2.96x", "2.99x", "3.02x", "3.05x", "3.08x", "3.11x", "3.14x", "3.17x", "3.20x", "3.23x", "3.26x", "3.29x", "3.32x", "3.35x", "3.38x", "3.41x", "3.44x", "3.47x", "3.49x", "3.52x", "3.55x", "3.58x", "3.61x", "3.64x", "3.67x", "3.70x", "3.73x", "3.76x", "3.79x", "3.82x", "3.85x", "3.88x", "3.91x", "3.94x", "3.97x", "4.00x"] },
  4020: { unit: "Hz", values: ["0 Hz", "8.30 Hz", "16.7 Hz", "25.3 Hz", "34.0 Hz", "42.8 Hz", "51.8 Hz", "60.9 Hz", "70.1 Hz", "79.5 Hz", "89.0 Hz", "98.7 Hz", "109 Hz", "119 Hz", "129 Hz", "139 Hz", "150 Hz", "160 Hz", "171 Hz", "182 Hz", "194 Hz", "205 Hz", "217 Hz", "229 Hz", "241 Hz", "253 Hz", "266 Hz", "279 Hz", "292 Hz", "305 Hz", "318 Hz", "332 Hz", "346 Hz", "361 Hz", "375 Hz", "390 Hz", "406 Hz", "421 Hz", "437 Hz", "453 Hz", "470 Hz", "487 Hz", "504 Hz", "522 Hz", "540 Hz", "558 Hz", "577 Hz", "596 Hz", "616 Hz", "636 Hz", "657 Hz", "678 Hz", "700 Hz", "722 Hz", "745 Hz", "768 Hz", "792 Hz", "817 Hz", "842 Hz", "868 Hz", "895 Hz", "922 Hz", "950 Hz", "979 Hz", "1.01 kHz", "1.04 kHz", "1.07 kHz", "1.10 kHz", "1.14 kHz", "1.17 kHz", "1.21 kHz", "1.24 kHz", "1.28 kHz", "1.32 kHz", "1.36 kHz", "1.40 kHz", "1.45 kHz", "1.49 kHz", "1.54 kHz", "1.58 kHz", "1.63 kHz", "1.69 kHz", "1.74 kHz", "1.80 kHz", "1.85 kHz", "1.91 kHz", "1.98 kHz", "2.04 kHz", "2.11 kHz", "2.18 kHz", "2.26 kHz", "2.33 kHz", "2.42 kHz", "2.50 kHz", "2.59 kHz", "2.69 kHz", "2.79 kHz", "2.89 kHz", "3.00 kHz", "3.12 kHz", "3.24 kHz", "3.37 kHz", "3.51 kHz", "3.66 kHz", "3.82 kHz", "3.99 kHz", "4.17 kHz", "4.37 kHz", "4.58 kHz", "4.80 kHz", "5.05 kHz", "5.32 kHz", "5.61 kHz", "5.93 kHz", "6.28 kHz", "6.66 kHz", "7.09 kHz", "7.57 kHz", "8.11 kHz", "8.73 kHz", "9.43 kHz", "10.2 kHz", "11.2 kHz", "12.3 kHz", "13.6 kHz", "15.2 kHz", "17.2 kHz", "19.8 kHz"] },
  4021: { unit: "Q", values: ["Q 0.50", "Q 0.50", "Q 0.51", "Q 0.51", "Q 0.52", "Q 0.52", "Q 0.52", "Q 0.53", "Q 0.53", "Q 0.54", "Q 0.54", "Q 0.55", "Q 0.55", "Q 0.56", "Q 0.56", "Q 0.57", "Q 0.57", "Q 0.58", "Q 0.58", "Q 0.59", "Q 0.59", "Q 0.60", "Q 0.60", "Q 0.61", "Q 0.62", "Q 0.62", "Q 0.63", "Q 0.64", "Q 0.64", "Q 0.65", "Q 0.65", "Q 0.66", "Q 0.67", "Q 0.68", "Q 0.68", "Q 0.69", "Q 0.70", "Q 0.71", "Q 0.71", "Q 0.72", "Q 0.73", "Q 0.74", "Q 0.75", "Q 0.76", "Q 0.77", "Q 0.77", "Q 0.78", "Q 0.79", "Q 0.80", "Q 0.81", "Q 0.82", "Q 0.84", "Q 0.85", "Q 0.86", "Q 0.87", "Q 0.88", "Q 0.89", "Q 0.91", "Q 0.92", "Q 0.93", "Q 0.95", "Q 0.96", "Q 0.98", "Q 0.99", "Q 1.01", "Q 1.02", "Q 1.04", "Q 1.06", "Q 1.08", "Q 1.09", "Q 1.11", "Q 1.13", "Q 1.15", "Q 1.18", "Q 1.20", "Q 1.22", "Q 1.25", "Q 1.27", "Q 1.30", "Q 1.32", "Q 1.35", "Q 1.38", "Q 1.41", "Q 1.44", "Q 1.48", "Q 1.51", "Q 1.55", "Q 1.59", "Q 1.63", "Q 1.67", "Q 1.72", "Q 1.76", "Q 1.81", "Q 1.87", "Q 1.92", "Q 1.98", "Q 2.05", "Q 2.12", "Q 2.19", "Q 2.27", "Q 2.35", "Q 2.44", "Q 2.54", "Q 2.65", "Q 2.76", "Q 2.89", "Q 3.02", "Q 3.17", "Q 3.34", "Q 3.53", "Q 3.74", "Q 3.97", "Q 4.23", "Q 4.54", "Q 4.88", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25"] },
  4023: { unit: "dB", values: ["−8.0 dB", "−8.0 dB", "−7.9 dB", "−7.9 dB", "−7.8 dB", "−7.8 dB", "−7.7 dB", "−7.6 dB", "−7.5 dB", "−7.3 dB", "−7.2 dB", "−7.0 dB", "−6.9 dB", "−6.7 dB", "−6.5 dB", "−6.3 dB", "−6.1 dB", "−5.9 dB", "−5.7 dB", "−5.4 dB", "−5.2 dB", "−5.0 dB", "−4.7 dB", "−4.5 dB", "−4.2 dB", "−4.0 dB", "−3.7 dB", "−3.5 dB", "−3.2 dB", "−2.9 dB", "−2.7 dB", "−2.4 dB", "−2.1 dB", "−1.9 dB", "−1.6 dB", "−1.4 dB", "−1.1 dB", "−0.8 dB", "−0.6 dB", "−0.3 dB", "−0.0 dB", "+0.2 dB", "+0.5 dB", "+0.7 dB", "+1.0 dB", "+1.2 dB", "+1.5 dB", "+1.7 dB", "+2.0 dB", "+2.2 dB", "+2.5 dB", "+2.7 dB", "+3.0 dB", "+3.2 dB", "+3.4 dB", "+3.7 dB", "+3.9 dB", "+4.1 dB", "+4.4 dB", "+4.6 dB", "+4.8 dB", "+5.0 dB", "+5.2 dB", "+5.5 dB", "+5.7 dB", "+5.9 dB", "+6.1 dB", "+6.3 dB", "+6.5 dB", "+6.7 dB", "+6.9 dB", "+7.1 dB", "+7.3 dB", "+7.5 dB", "+7.7 dB", "+7.9 dB", "+8.1 dB", "+8.3 dB", "+8.5 dB", "+8.7 dB", "+8.9 dB", "+9.1 dB", "+9.3 dB", "+9.4 dB", "+9.6 dB", "+9.8 dB", "+10.0 dB", "+10.1 dB", "+10.3 dB", "+10.5 dB", "+10.7 dB", "+10.8 dB", "+11.0 dB", "+11.2 dB", "+11.3 dB", "+11.5 dB", "+11.7 dB", "+11.8 dB", "+12.0 dB", "+12.1 dB", "+12.3 dB", "+12.5 dB", "+12.6 dB", "+12.8 dB", "+12.9 dB", "+13.1 dB", "+13.2 dB", "+13.4 dB", "+13.5 dB", "+13.7 dB", "+13.8 dB", "+14.0 dB", "+14.1 dB", "+14.2 dB", "+14.4 dB", "+14.5 dB", "+14.7 dB", "+14.8 dB", "+14.9 dB", "+15.1 dB", "+15.2 dB", "+15.3 dB", "+15.5 dB", "+15.6 dB", "+15.7 dB", "+15.9 dB", "+16.0 dB", "+16.1 dB"] },
  4024: { unit: "Hz", values: ["2.9 h", "22 min", "6 min", "3 min", "0.012 Hz", "0.021 Hz", "0.033 Hz", "0.049 Hz", "0.070 Hz", "0.095 Hz", "0.13 Hz", "0.16 Hz", "0.21 Hz", "0.26 Hz", "0.32 Hz", "0.39 Hz", "0.47 Hz", "0.56 Hz", "0.65 Hz", "0.76 Hz", "0.88 Hz", "1.02 Hz", "1.16 Hz", "1.32 Hz", "1.49 Hz", "1.68 Hz", "1.88 Hz", "2.09 Hz", "2.33 Hz", "2.57 Hz", "2.84 Hz", "3.13 Hz", "3.43 Hz", "3.75 Hz", "4.09 Hz", "4.45 Hz", "4.83 Hz", "5.23 Hz", "5.66 Hz", "6.10 Hz", "6.57 Hz", "7.07 Hz", "7.58 Hz", "8.12 Hz", "8.69 Hz", "9.28 Hz", "9.90 Hz", "10.5 Hz", "11.2 Hz", "11.9 Hz", "12.7 Hz", "13.4 Hz", "14.2 Hz", "15.0 Hz", "15.9 Hz", "16.7 Hz", "17.7 Hz", "18.6 Hz", "19.6 Hz", "20.6 Hz", "21.6 Hz", "22.7 Hz", "23.8 Hz", "25.0 Hz", "26.2 Hz", "27.4 Hz", "28.7 Hz", "30.0 Hz", "31.3 Hz", "32.7 Hz", "34.1 Hz", "35.6 Hz", "37.1 Hz", "38.6 Hz", "40.2 Hz", "41.9 Hz", "43.5 Hz", "45.3 Hz", "47.0 Hz", "48.8 Hz", "50.7 Hz", "52.6 Hz", "54.5 Hz", "56.5 Hz", "58.6 Hz", "60.7 Hz", "62.8 Hz", "65.0 Hz", "67.2 Hz", "69.5 Hz", "71.9 Hz", "74.3 Hz", "76.7 Hz", "79.2 Hz", "81.8 Hz", "84.4 Hz", "87.0 Hz", "89.8 Hz", "92.5 Hz", "95.4 Hz", "98.3 Hz", "101 Hz", "104 Hz", "107 Hz", "110 Hz", "114 Hz", "117 Hz", "120 Hz", "124 Hz", "127 Hz", "130 Hz", "134 Hz", "138 Hz", "141 Hz", "145 Hz", "149 Hz", "153 Hz", "157 Hz", "161 Hz", "165 Hz", "169 Hz", "173 Hz", "177 Hz", "182 Hz", "186 Hz", "191 Hz", "195 Hz", "200 Hz"] },
  4026: { unit: "%", values: ["±0%", "±1%", "±2%", "±2%", "±3%", "±4%", "±5%", "±6%", "±6%", "±7%", "±8%", "±9%", "±9%", "±10%", "±11%", "±12%", "±13%", "±13%", "±14%", "±15%", "±16%", "±17%", "±17%", "±18%", "±19%", "±20%", "±20%", "±21%", "±22%", "±23%", "±24%", "±24%", "±25%", "±26%", "±27%", "±28%", "±28%", "±29%", "±30%", "±31%", "±31%", "±32%", "±33%", "±34%", "±35%", "±35%", "±36%", "±37%", "±38%", "±39%", "±39%", "±40%", "±41%", "±42%", "±43%", "±43%", "±44%", "±45%", "±46%", "±46%", "±47%", "±48%", "±49%", "±50%", "±50%", "±51%", "±52%", "±53%", "±54%", "±54%", "±55%", "±56%", "±57%", "±57%", "±58%", "±59%", "±60%", "±61%", "±61%", "±62%", "±63%", "±64%", "±65%", "±65%", "±66%", "±67%", "±68%", "±69%", "±69%", "±70%", "±71%", "±72%", "±72%", "±73%", "±74%", "±75%", "±76%", "±76%", "±77%", "±78%", "±79%", "±80%", "±80%", "±81%", "±82%", "±83%", "±83%", "±84%", "±85%", "±86%", "±87%", "±87%", "±88%", "±89%", "±90%", "±91%", "±91%", "±92%", "±93%", "±94%", "±94%", "±95%", "±96%", "±97%", "±98%", "±98%", "±99%", "±100%"] },
  4029: { unit: "deg", values: ["0°", "3°", "6°", "9°", "11°", "14°", "17°", "20°", "23°", "26°", "28°", "31°", "34°", "37°", "40°", "43°", "45°", "48°", "51°", "54°", "57°", "60°", "62°", "65°", "68°", "71°", "74°", "77°", "79°", "82°", "85°", "88°", "91°", "94°", "96°", "99°", "102°", "105°", "108°", "111°", "113°", "116°", "119°", "122°", "125°", "128°", "130°", "133°", "136°", "139°", "142°", "145°", "147°", "150°", "153°", "156°", "159°", "162°", "164°", "167°", "170°", "173°", "176°", "179°", "181°", "184°", "187°", "190°", "193°", "196°", "198°", "201°", "204°", "207°", "210°", "213°", "215°", "218°", "221°", "224°", "227°", "230°", "232°", "235°", "238°", "241°", "244°", "247°", "249°", "252°", "255°", "258°", "261°", "264°", "266°", "269°", "272°", "275°", "278°", "281°", "283°", "286°", "289°", "292°", "295°", "298°", "300°", "303°", "306°", "309°", "312°", "315°", "317°", "320°", "323°", "326°", "329°", "332°", "334°", "337°", "340°", "343°", "346°", "349°", "351°", "354°", "357°", "360°"] },
  4031: { unit: "dB", values: ["−∞ dB", "−42.1 dB", "−36.1 dB", "−32.5 dB", "−30.0 dB", "−28.1 dB", "−26.5 dB", "−25.2 dB", "−24.0 dB", "−23.0 dB", "−22.1 dB", "−21.2 dB", "−20.5 dB", "−19.8 dB", "−19.2 dB", "−18.6 dB", "−18.0 dB", "−17.5 dB", "−17.0 dB", "−16.5 dB", "−16.1 dB", "−15.6 dB", "−15.2 dB", "−14.8 dB", "−14.5 dB", "−14.1 dB", "−13.8 dB", "−13.4 dB", "−13.1 dB", "−12.8 dB", "−12.5 dB", "−12.2 dB", "−12.0 dB", "−11.7 dB", "−11.4 dB", "−11.2 dB", "−11.0 dB", "−10.7 dB", "−10.5 dB", "−10.3 dB", "−10.0 dB", "−9.8 dB", "−9.6 dB", "−9.4 dB", "−9.2 dB", "−9.0 dB", "−8.8 dB", "−8.6 dB", "−8.5 dB", "−8.3 dB", "−8.1 dB", "−7.9 dB", "−7.8 dB", "−7.6 dB", "−7.4 dB", "−7.3 dB", "−7.1 dB", "−7.0 dB", "−6.8 dB", "−6.7 dB", "−6.5 dB", "−6.4 dB", "−6.2 dB", "−6.1 dB", "−6.0 dB", "−5.8 dB", "−5.7 dB", "−5.6 dB", "−5.4 dB", "−5.3 dB", "−5.2 dB", "−5.1 dB", "−4.9 dB", "−4.8 dB", "−4.7 dB", "−4.6 dB", "−4.5 dB", "−4.3 dB", "−4.2 dB", "−4.1 dB", "−4.0 dB", "−3.9 dB", "−3.8 dB", "−3.7 dB", "−3.6 dB", "−3.5 dB", "−3.4 dB", "−3.3 dB", "−3.2 dB", "−3.1 dB", "−3.0 dB", "−2.9 dB", "−2.8 dB", "−2.7 dB", "−2.6 dB", "−2.5 dB", "−2.4 dB", "−2.3 dB", "−2.3 dB", "−2.2 dB", "−2.1 dB", "−2.0 dB", "−1.9 dB", "−1.8 dB", "−1.7 dB", "−1.7 dB", "−1.6 dB", "−1.5 dB", "−1.4 dB", "−1.3 dB", "−1.2 dB", "−1.2 dB", "−1.1 dB", "−1.0 dB", "−0.9 dB", "−0.9 dB", "−0.8 dB", "−0.7 dB", "−0.6 dB", "−0.6 dB", "−0.5 dB", "−0.4 dB", "−0.3 dB", "−0.3 dB", "−0.2 dB", "−0.1 dB", "−0.1 dB", "0.0 dB"] },
  4032: { unit: "L/R", values: ["L100%", "L98%", "L97%", "L95%", "L94%", "L92%", "L90%", "L89%", "L87%", "L86%", "L84%", "L83%", "L81%", "L79%", "L78%", "L76%", "L75%", "L73%", "L71%", "L70%", "L68%", "L67%", "L65%", "L63%", "L62%", "L60%", "L59%", "L57%", "L56%", "L54%", "L52%", "L51%", "L49%", "L48%", "L46%", "L44%", "L43%", "L41%", "L40%", "L38%", "L37%", "L35%", "L33%", "L32%", "L30%", "L29%", "L27%", "L25%", "L24%", "L22%", "L21%", "L19%", "L17%", "L16%", "L14%", "L13%", "L11%", "L10%", "L8%", "L6%", "L5%", "L3%", "L2%", "C", "R2%", "R3%", "R5%", "R6%", "R8%", "R9%", "R11%", "R13%", "R14%", "R16%", "R17%", "R19%", "R20%", "R22%", "R23%", "R25%", "R27%", "R28%", "R30%", "R31%", "R33%", "R34%", "R36%", "R38%", "R39%", "R41%", "R42%", "R44%", "R45%", "R47%", "R48%", "R50%", "R52%", "R53%", "R55%", "R56%", "R58%", "R59%", "R61%", "R63%", "R64%", "R66%", "R67%", "R69%", "R70%", "R72%", "R73%", "R75%", "R77%", "R78%", "R80%", "R81%", "R83%", "R84%", "R86%", "R88%", "R89%", "R91%", "R92%", "R94%", "R95%", "R97%", "R98%", "R100%"] },
  4033: { unit: "Hz", values: ["0 Hz", "61.8 Hz", "124 Hz", "188 Hz", "252 Hz", "317 Hz", "383 Hz", "450 Hz", "518 Hz", "586 Hz", "656 Hz", "727 Hz", "798 Hz", "871 Hz", "945 Hz", "1.02 kHz", "1.10 kHz", "1.17 kHz", "1.25 kHz", "1.33 kHz", "1.41 kHz", "1.49 kHz", "1.57 kHz", "1.66 kHz", "1.74 kHz", "1.83 kHz", "1.92 kHz", "2.01 kHz", "2.10 kHz", "2.19 kHz", "2.29 kHz", "2.38 kHz", "2.48 kHz", "2.58 kHz", "2.68 kHz", "2.78 kHz", "2.88 kHz", "2.99 kHz", "3.09 kHz", "3.20 kHz", "3.31 kHz", "3.43 kHz", "3.54 kHz", "3.66 kHz", "3.78 kHz", "3.90 kHz", "4.02 kHz", "4.15 kHz", "4.28 kHz", "4.41 kHz", "4.54 kHz", "4.67 kHz", "4.81 kHz", "4.95 kHz", "5.10 kHz", "5.24 kHz", "5.39 kHz", "5.55 kHz", "5.70 kHz", "5.86 kHz", "6.03 kHz", "6.19 kHz", "6.36 kHz", "6.53 kHz", "6.71 kHz", "6.89 kHz", "7.08 kHz", "7.27 kHz", "7.46 kHz", "7.66 kHz", "7.86 kHz", "8.07 kHz", "8.29 kHz", "8.50 kHz", "8.73 kHz", "8.96 kHz", "9.19 kHz", "9.43 kHz", "9.68 kHz", "9.94 kHz", "10.2 kHz", "10.5 kHz", "10.7 kHz", "11.0 kHz", "11.3 kHz", "11.6 kHz", "11.9 kHz", "12.2 kHz", "12.6 kHz", "12.9 kHz", "13.3 kHz", "13.6 kHz", "14.0 kHz", "14.4 kHz", "14.8 kHz", "15.2 kHz", "15.6 kHz", "16.0 kHz", "16.5 kHz", "17.0 kHz", "17.4 kHz", "18.0 kHz", "18.5 kHz", "19.0 kHz", "19.6 kHz", "20.2 kHz", "20.8 kHz", "21.4 kHz", "22.1 kHz", "22.8 kHz", "23.5 kHz", "24.3 kHz", "25.1 kHz", "25.9 kHz", "26.8 kHz", "27.7 kHz", "28.7 kHz", "29.7 kHz", "30.8 kHz", "32.0 kHz", "33.2 kHz", "34.5 kHz", "35.8 kHz", "37.3 kHz", "38.8 kHz", "40.5 kHz", "42.2 kHz", "44.1 kHz"] },
  4034: { unit: "dB", values: ["−0.1 dB", "+0.0 dB", "+0.1 dB", "+0.3 dB", "+0.4 dB", "+0.5 dB", "+0.7 dB", "+0.8 dB", "+1.0 dB", "+1.1 dB", "+1.2 dB", "+1.4 dB", "+1.5 dB", "+1.6 dB", "+1.8 dB", "+1.9 dB", "+2.1 dB", "+2.2 dB", "+2.3 dB", "+2.5 dB", "+2.6 dB", "+2.8 dB", "+2.9 dB", "+3.0 dB", "+3.2 dB", "+3.3 dB", "+3.5 dB", "+3.6 dB", "+3.8 dB", "+3.9 dB", "+4.0 dB", "+4.2 dB", "+4.3 dB", "+4.5 dB", "+4.6 dB", "+4.8 dB", "+4.9 dB", "+5.1 dB", "+5.2 dB", "+5.4 dB", "+5.5 dB", "+5.7 dB", "+5.8 dB", "+6.0 dB", "+6.1 dB", "+6.3 dB", "+6.4 dB", "+6.6 dB", "+6.8 dB", "+6.9 dB", "+7.1 dB", "+7.2 dB", "+7.4 dB", "+7.6 dB", "+7.7 dB", "+7.9 dB", "+8.1 dB", "+8.2 dB", "+8.4 dB", "+8.6 dB", "+8.7 dB", "+8.9 dB", "+9.1 dB", "+9.3 dB", "+9.5 dB", "+9.6 dB", "+9.8 dB", "+10.0 dB", "+10.2 dB", "+10.4 dB", "+10.6 dB", "+10.8 dB", "+11.0 dB", "+11.2 dB", "+11.4 dB", "+11.6 dB", "+11.8 dB", "+12.0 dB", "+12.2 dB", "+12.4 dB", "+12.7 dB", "+12.9 dB", "+13.1 dB", "+13.3 dB", "+13.6 dB", "+13.8 dB", "+14.1 dB", "+14.3 dB", "+14.6 dB", "+14.8 dB", "+15.1 dB", "+15.4 dB", "+15.6 dB", "+15.9 dB", "+16.2 dB", "+16.5 dB", "+16.8 dB", "+17.1 dB", "+17.5 dB", "+17.8 dB", "+18.1 dB", "+18.5 dB", "+18.9 dB", "+19.2 dB", "+19.6 dB", "+20.0 dB", "+20.5 dB", "+20.9 dB", "+21.4 dB", "+21.9 dB", "+22.4 dB", "+22.9 dB", "+23.5 dB", "+24.1 dB", "+24.7 dB", "+25.4 dB", "+26.1 dB", "+26.9 dB", "+27.8 dB", "+28.7 dB", "+29.8 dB", "+31.0 dB", "+32.3 dB", "+34.0 dB", "+35.9 dB", "+38.5 dB", "+42.0 dB", "+48.1 dB"] },
  5e3: { unit: "Hz", values: ["8.18 Hz", "8.66 Hz", "9.18 Hz", "9.72 Hz", "10.3 Hz", "10.9 Hz", "11.6 Hz", "12.2 Hz", "13.0 Hz", "13.8 Hz", "14.6 Hz", "15.4 Hz", "16.4 Hz", "17.3 Hz", "18.4 Hz", "19.4 Hz", "20.6 Hz", "21.8 Hz", "23.1 Hz", "24.5 Hz", "26.0 Hz", "27.5 Hz", "29.1 Hz", "30.9 Hz", "32.7 Hz", "34.6 Hz", "36.7 Hz", "38.9 Hz", "41.2 Hz", "43.7 Hz", "46.2 Hz", "49.0 Hz", "51.9 Hz", "55.0 Hz", "58.3 Hz", "61.7 Hz", "65.4 Hz", "69.3 Hz", "73.4 Hz", "77.8 Hz", "82.4 Hz", "87.3 Hz", "92.5 Hz", "98.0 Hz", "104 Hz", "110 Hz", "117 Hz", "123 Hz", "131 Hz", "139 Hz", "147 Hz", "156 Hz", "165 Hz", "175 Hz", "185 Hz", "196 Hz", "208 Hz", "220 Hz", "233 Hz", "247 Hz", "262 Hz", "277 Hz", "294 Hz", "311 Hz", "330 Hz", "349 Hz", "370 Hz", "392 Hz", "415 Hz", "440 Hz", "466 Hz", "494 Hz", "523 Hz", "554 Hz", "587 Hz", "622 Hz", "659 Hz", "698 Hz", "740 Hz", "784 Hz", "831 Hz", "880 Hz", "932 Hz", "988 Hz", "1.05 kHz", "1.11 kHz", "1.17 kHz", "1.24 kHz", "1.32 kHz", "1.40 kHz", "1.48 kHz", "1.57 kHz", "1.66 kHz", "1.76 kHz", "1.86 kHz", "1.98 kHz", "2.09 kHz", "2.22 kHz", "2.35 kHz", "2.49 kHz", "2.64 kHz", "2.79 kHz", "2.96 kHz", "3.14 kHz", "3.32 kHz", "3.52 kHz", "3.73 kHz", "3.95 kHz", "4.19 kHz", "4.43 kHz", "4.70 kHz", "4.98 kHz", "5.27 kHz", "5.59 kHz", "5.92 kHz", "6.27 kHz", "6.64 kHz", "7.04 kHz", "7.46 kHz", "7.90 kHz", "8.37 kHz", "8.87 kHz", "9.40 kHz", "9.96 kHz", "10.5 kHz", "11.2 kHz", "11.8 kHz", "12.5 kHz"] },
  5001: { unit: "ct", values: ["−52.3 ct", "−51.4 ct", "−50.6 ct", "−49.7 ct", "−48.9 ct", "−48.1 ct", "−47.2 ct", "−46.4 ct", "−45.6 ct", "−44.8 ct", "−43.9 ct", "−43.1 ct", "−42.3 ct", "−41.4 ct", "−40.6 ct", "−39.8 ct", "−38.9 ct", "−38.1 ct", "−37.3 ct", "−36.5 ct", "−35.6 ct", "−34.8 ct", "−34.0 ct", "−33.1 ct", "−32.3 ct", "−31.5 ct", "−30.7 ct", "−29.8 ct", "−29.0 ct", "−28.2 ct", "−27.4 ct", "−26.5 ct", "−25.7 ct", "−24.9 ct", "−24.1 ct", "−23.3 ct", "−22.4 ct", "−21.6 ct", "−20.8 ct", "−20.0 ct", "−19.2 ct", "−18.3 ct", "−17.5 ct", "−16.7 ct", "−15.9 ct", "−15.1 ct", "−14.2 ct", "−13.4 ct", "−12.6 ct", "−11.8 ct", "−11.0 ct", "−10.2 ct", "−9.3 ct", "−8.5 ct", "−7.7 ct", "−6.9 ct", "−6.1 ct", "−5.3 ct", "−4.5 ct", "−3.7 ct", "−2.8 ct", "−2.0 ct", "−1.2 ct", "−0.4 ct", "+0.4 ct", "+1.2 ct", "+2.0 ct", "+2.8 ct", "+3.6 ct", "+4.5 ct", "+5.3 ct", "+6.1 ct", "+6.9 ct", "+7.7 ct", "+8.5 ct", "+9.3 ct", "+10.1 ct", "+10.9 ct", "+11.7 ct", "+12.5 ct", "+13.3 ct", "+14.1 ct", "+14.9 ct", "+15.7 ct", "+16.5 ct", "+17.3 ct", "+18.1 ct", "+18.9 ct", "+19.7 ct", "+20.5 ct", "+21.3 ct", "+22.1 ct", "+22.9 ct", "+23.7 ct", "+24.5 ct", "+25.3 ct", "+26.1 ct", "+26.9 ct", "+27.7 ct", "+28.5 ct", "+29.3 ct", "+30.1 ct", "+30.9 ct", "+31.7 ct", "+32.5 ct", "+33.3 ct", "+34.1 ct", "+34.9 ct", "+35.7 ct", "+36.5 ct", "+37.3 ct", "+38.1 ct", "+38.9 ct", "+39.7 ct", "+40.5 ct", "+41.2 ct", "+42.0 ct", "+42.8 ct", "+43.6 ct", "+44.4 ct", "+45.2 ct", "+46.0 ct", "+46.8 ct", "+47.6 ct", "+48.4 ct", "+49.1 ct", "+49.9 ct", "+50.7 ct"] },
  5003: { unit: "%", values: ["0.0%", "0.4%", "0.8%", "1.2%", "1.6%", "2.0%", "2.4%", "2.8%", "3.1%", "3.5%", "3.9%", "4.3%", "4.7%", "5.1%", "5.5%", "5.9%", "6.3%", "6.7%", "7.1%", "7.5%", "7.9%", "8.3%", "8.7%", "9.1%", "9.4%", "9.8%", "10%", "11%", "11%", "11%", "12%", "12%", "13%", "13%", "13%", "14%", "14%", "15%", "15%", "15%", "16%", "16%", "17%", "17%", "17%", "18%", "18%", "19%", "19%", "19%", "20%", "20%", "20%", "21%", "21%", "22%", "22%", "22%", "23%", "23%", "24%", "24%", "24%", "25%", "25%", "26%", "26%", "26%", "27%", "27%", "28%", "28%", "28%", "29%", "29%", "30%", "30%", "30%", "31%", "31%", "31%", "32%", "32%", "33%", "33%", "33%", "34%", "34%", "35%", "35%", "35%", "36%", "36%", "37%", "37%", "37%", "38%", "38%", "39%", "39%", "39%", "40%", "40%", "41%", "41%", "41%", "42%", "42%", "43%", "43%", "43%", "44%", "44%", "44%", "45%", "45%", "46%", "46%", "46%", "47%", "47%", "48%", "48%", "48%", "49%", "49%", "50%", "50%"] },
  5004: { unit: "ms", values: ["0 ms", "2.9 ms", "4.3 ms", "4.3 ms", "5.8 ms", "7.2 ms", "8.7 ms", "10 ms", "12 ms", "13 ms", "14 ms", "14 ms", "16 ms", "17 ms", "19 ms", "20 ms", "22 ms", "23 ms", "25 ms", "28 ms", "29 ms", "30 ms", "32 ms", "33 ms", "35 ms", "36 ms", "39 ms", "41 ms", "42 ms", "43 ms", "46 ms", "48 ms", "51 ms", "52 ms", "54 ms", "57 ms", "58 ms", "61 ms", "62 ms", "65 ms", "68 ms", "70 ms", "72 ms", "75 ms", "78 ms", "81 ms", "84 ms", "86 ms", "88 ms", "93 ms", "96 ms", "99 ms", "101 ms", "104 ms", "109 ms", "112 ms", "115 ms", "119 ms", "123 ms", "126 ms", "130 ms", "135 ms", "139 ms", "144 ms", "148 ms", "152 ms", "158 ms", "162 ms", "168 ms", "173 ms", "178 ms", "184 ms", "190 ms", "197 ms", "203 ms", "210 ms", "216 ms", "223 ms", "231 ms", "239 ms", "246 ms", "255 ms", "264 ms", "274 ms", "283 ms", "293 ms", "304 ms", "315 ms", "328 ms", "339 ms", "352 ms", "367 ms", "381 ms", "396 ms", "412 ms", "429 ms", "448 ms", "468 ms", "489 ms", "512 ms", "536 ms", "563 ms", "590 ms", "621 ms", "654 ms", "690 ms", "729 ms", "773 ms", "822 ms", "876 ms", "935 ms", "1.00 s", "1.08 s", "1.17 s", "1.27 s", "1.38 s", "1.52 s", "1.69 s", "1.89 s", "2.15 s", "2.48 s", "2.91 s", "3.52 s", "4.44 s", "5.97 s", "9.02 s", "18.2 s", "∞"] },
  5005: { unit: "ms", values: ["1.45 ms", "13.0 ms", "24.6 ms", "36.2 ms", "49.3 ms", "60.9 ms", "73.9 ms", "85.5 ms", "98.6 ms", "112 ms", "125 ms", "139 ms", "152 ms", "167 ms", "181 ms", "196 ms", "210 ms", "225 ms", "241 ms", "257 ms", "273 ms", "289 ms", "304 ms", "322 ms", "339 ms", "357 ms", "374 ms", "393 ms", "412 ms", "431 ms", "449 ms", "470 ms", "490 ms", "510 ms", "531 ms", "552 ms", "574 ms", "597 ms", "621 ms", "644 ms", "668 ms", "693 ms", "718 ms", "744 ms", "770 ms", "797 ms", "825 ms", "853 ms", "882 ms", "912 ms", "942 ms", "974 ms", "1.01 s", "1.04 s", "1.07 s", "1.11 s", "1.14 s", "1.18 s", "1.22 s", "1.26 s", "1.30 s", "1.34 s", "1.38 s", "1.43 s", "1.47 s", "1.52 s", "1.57 s", "1.62 s", "1.67 s", "1.73 s", "1.78 s", "1.84 s", "1.90 s", "1.96 s", "2.03 s", "2.09 s", "2.16 s", "2.23 s", "2.31 s", "2.39 s", "2.47 s", "2.55 s", "2.64 s", "2.73 s", "2.83 s", "2.93 s", "3.04 s", "3.15 s", "3.27 s", "3.40 s", "3.53 s", "3.67 s", "3.81 s", "3.97 s", "4.13 s", "4.30 s", "4.49 s", "4.69 s", "4.90 s", "5.13 s", "5.37 s", "5.63 s", "5.91 s", "6.22 s", "6.55 s", "6.92 s", "7.32 s", "7.75 s", "8.24 s", "8.78 s", "9.38 s", "10.1 s", "10.8 s", "11.7 s", "12.7 s", "13.9 s", "15.3 s", "17.0 s", "19.0 s", "21.6 s", "24.8 s", "29.2 s", "35.4 s", "44.6 s", "59.9 s", "90.6 s", "183 s", "∞"] },
  5006: { unit: "%", values: ["−100%", "−98%", "−97%", "−95%", "−94%", "−92%", "−91%", "−89%", "−87%", "−86%", "−84%", "−83%", "−81%", "−79%", "−78%", "−76%", "−75%", "−73%", "−72%", "−70%", "−68%", "−67%", "−65%", "−64%", "−62%", "−61%", "−59%", "−57%", "−56%", "−54%", "−53%", "−51%", "−50%", "−48%", "−46%", "−45%", "−43%", "−42%", "−40%", "−39%", "−37%", "−35%", "−34%", "−32%", "−31%", "−29%", "−28%", "−26%", "−24%", "−23%", "−21%", "−20%", "−18%", "−17%", "−15%", "−13%", "−12%", "−10%", "−9%", "−7%", "−6%", "−4%", "−2%", "−1%", "+1%", "+2%", "+4%", "+6%", "+7%", "+9%", "+10%", "+12%", "+13%", "+15%", "+17%", "+18%", "+20%", "+21%", "+23%", "+24%", "+26%", "+28%", "+29%", "+31%", "+32%", "+34%", "+35%", "+37%", "+39%", "+40%", "+42%", "+43%", "+45%", "+46%", "+48%", "+50%", "+51%", "+53%", "+54%", "+56%", "+57%", "+59%", "+61%", "+62%", "+64%", "+65%", "+67%", "+68%", "+70%", "+72%", "+73%", "+75%", "+76%", "+78%", "+79%", "+81%", "+83%", "+84%", "+86%", "+87%", "+89%", "+91%", "+92%", "+94%", "+95%", "+97%", "+98%", "+100%"] },
  5008: { unit: "%", values: ["±0%", "±1%", "±2%", "±2%", "±3%", "±4%", "±5%", "±6%", "±6%", "±7%", "±8%", "±9%", "±9%", "±10%", "±11%", "±12%", "±13%", "±13%", "±14%", "±15%", "±16%", "±17%", "±17%", "±18%", "±19%", "±20%", "±20%", "±21%", "±22%", "±23%", "±24%", "±24%", "±25%", "±26%", "±27%", "±28%", "±28%", "±29%", "±30%", "±31%", "±31%", "±32%", "±33%", "±34%", "±35%", "±35%", "±36%", "±37%", "±38%", "±39%", "±39%", "±40%", "±41%", "±42%", "±43%", "±43%", "±44%", "±45%", "±46%", "±46%", "±47%", "±48%", "±49%", "±50%", "±50%", "±51%", "±52%", "±53%", "±54%", "±54%", "±55%", "±56%", "±57%", "±57%", "±58%", "±59%", "±60%", "±61%", "±61%", "±62%", "±63%", "±64%", "±65%", "±65%", "±66%", "±67%", "±68%", "±69%", "±69%", "±70%", "±71%", "±72%", "±72%", "±73%", "±74%", "±75%", "±76%", "±76%", "±77%", "±78%", "±79%", "±80%", "±80%", "±81%", "±82%", "±83%", "±83%", "±84%", "±85%", "±86%", "±87%", "±87%", "±88%", "±89%", "±90%", "±91%", "±91%", "±92%", "±93%", "±94%", "±94%", "±95%", "±96%", "±97%", "±98%", "±98%", "±99%", "±100%"] },
  5010: { unit: "Hz", values: ["8.2 Hz", "8.7 Hz", "9.2 Hz", "9.7 Hz", "10.3 Hz", "10.9 Hz", "11.6 Hz", "12.3 Hz", "13.0 Hz", "13.8 Hz", "14.6 Hz", "15.4 Hz", "16.4 Hz", "17.3 Hz", "18.4 Hz", "19.4 Hz", "20.6 Hz", "21.8 Hz", "23.1 Hz", "24.5 Hz", "26.0 Hz", "27.5 Hz", "29.1 Hz", "30.9 Hz", "32.7 Hz", "34.7 Hz", "36.7 Hz", "38.9 Hz", "41.2 Hz", "43.7 Hz", "46.3 Hz", "49.0 Hz", "51.9 Hz", "55.0 Hz", "58.3 Hz", "61.7 Hz", "65.4 Hz", "69.3 Hz", "73.4 Hz", "77.8 Hz", "82.4 Hz", "87.3 Hz", "92.5 Hz", "98.0 Hz", "104 Hz", "110 Hz", "117 Hz", "123 Hz", "131 Hz", "139 Hz", "147 Hz", "156 Hz", "165 Hz", "175 Hz", "185 Hz", "196 Hz", "208 Hz", "220 Hz", "233 Hz", "247 Hz", "262 Hz", "277 Hz", "294 Hz", "311 Hz", "330 Hz", "349 Hz", "370 Hz", "392 Hz", "415 Hz", "440 Hz", "466 Hz", "494 Hz", "523 Hz", "554 Hz", "587 Hz", "622 Hz", "659 Hz", "699 Hz", "740 Hz", "784 Hz", "831 Hz", "880 Hz", "933 Hz", "988 Hz", "1.05 kHz", "1.11 kHz", "1.17 kHz", "1.24 kHz", "1.32 kHz", "1.40 kHz", "1.48 kHz", "1.57 kHz", "1.66 kHz", "1.76 kHz", "1.87 kHz", "1.98 kHz", "2.09 kHz", "2.22 kHz", "2.35 kHz", "2.49 kHz", "2.64 kHz", "2.79 kHz", "2.96 kHz", "3.14 kHz", "3.32 kHz", "3.52 kHz", "3.73 kHz", "3.95 kHz", "4.19 kHz", "4.44 kHz", "4.70 kHz", "4.98 kHz", "5.28 kHz", "5.59 kHz", "5.92 kHz", "6.27 kHz", "6.65 kHz", "7.04 kHz", "7.46 kHz", "7.90 kHz", "8.37 kHz", "8.87 kHz", "9.40 kHz", "9.96 kHz", "10.55 kHz", "11.18 kHz", "11.84 kHz", "12.55 kHz"] },
  5011: { unit: "Hz", values: ["8.2 Hz", "8.7 Hz", "9.2 Hz", "9.7 Hz", "10.3 Hz", "10.9 Hz", "11.6 Hz", "12.3 Hz", "13.0 Hz", "13.8 Hz", "14.6 Hz", "15.4 Hz", "16.4 Hz", "17.3 Hz", "18.4 Hz", "19.4 Hz", "20.6 Hz", "21.8 Hz", "23.1 Hz", "24.5 Hz", "26.0 Hz", "27.5 Hz", "29.1 Hz", "30.9 Hz", "32.7 Hz", "34.7 Hz", "36.7 Hz", "38.9 Hz", "41.2 Hz", "43.7 Hz", "46.3 Hz", "49.0 Hz", "51.9 Hz", "55.0 Hz", "58.3 Hz", "61.7 Hz", "65.4 Hz", "69.3 Hz", "73.4 Hz", "77.8 Hz", "82.4 Hz", "87.3 Hz", "92.5 Hz", "98.0 Hz", "104 Hz", "110 Hz", "117 Hz", "123 Hz", "131 Hz", "139 Hz", "147 Hz", "156 Hz", "165 Hz", "175 Hz", "185 Hz", "196 Hz", "208 Hz", "220 Hz", "233 Hz", "247 Hz", "262 Hz", "277 Hz", "294 Hz", "311 Hz", "330 Hz", "349 Hz", "370 Hz", "392 Hz", "415 Hz", "440 Hz", "466 Hz", "494 Hz", "523 Hz", "554 Hz", "587 Hz", "622 Hz", "659 Hz", "699 Hz", "740 Hz", "784 Hz", "831 Hz", "880 Hz", "933 Hz", "988 Hz", "1.05 kHz", "1.11 kHz", "1.17 kHz", "1.24 kHz", "1.32 kHz", "1.40 kHz", "1.48 kHz", "1.57 kHz", "1.66 kHz", "1.76 kHz", "1.87 kHz", "1.98 kHz", "2.09 kHz", "2.22 kHz", "2.35 kHz", "2.49 kHz", "2.64 kHz", "2.79 kHz", "2.96 kHz", "3.14 kHz", "3.32 kHz", "3.52 kHz", "3.73 kHz", "3.95 kHz", "4.19 kHz", "4.44 kHz", "4.70 kHz", "4.98 kHz", "5.28 kHz", "5.59 kHz", "5.92 kHz", "6.27 kHz", "6.65 kHz", "7.04 kHz", "7.46 kHz", "7.90 kHz", "8.37 kHz", "8.87 kHz", "9.40 kHz", "9.96 kHz", "10.55 kHz", "11.18 kHz", "11.84 kHz", "12.55 kHz"] },
  5012: { unit: "%", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  5013: { unit: "%", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  5017: { unit: "%", values: ["0%", "1%", "2%", "2%", "3%", "4%", "5%", "6%", "6%", "7%", "8%", "9%", "9%", "10%", "11%", "12%", "13%", "13%", "14%", "15%", "16%", "17%", "17%", "18%", "19%", "20%", "20%", "21%", "22%", "23%", "24%", "24%", "25%", "26%", "27%", "28%", "28%", "29%", "30%", "31%", "31%", "32%", "33%", "34%", "35%", "35%", "36%", "37%", "38%", "39%", "39%", "40%", "41%", "42%", "43%", "43%", "44%", "45%", "46%", "46%", "47%", "48%", "49%", "50%", "50%", "51%", "52%", "53%", "54%", "54%", "55%", "56%", "57%", "57%", "58%", "59%", "60%", "61%", "61%", "62%", "63%", "64%", "65%", "65%", "66%", "67%", "68%", "69%", "69%", "70%", "71%", "72%", "72%", "73%", "74%", "75%", "76%", "76%", "77%", "78%", "79%", "80%", "80%", "81%", "82%", "83%", "83%", "84%", "85%", "86%", "87%", "87%", "88%", "89%", "90%", "91%", "91%", "92%", "93%", "94%", "94%", "95%", "96%", "97%", "98%", "98%", "99%", "100%"] },
  5018: { unit: "x", values: ["0.25x", "0.28x", "0.31x", "0.34x", "0.37x", "0.40x", "0.43x", "0.46x", "0.49x", "0.52x", "0.54x", "0.57x", "0.60x", "0.63x", "0.66x", "0.69x", "0.72x", "0.75x", "0.78x", "0.81x", "0.84x", "0.87x", "0.90x", "0.93x", "0.96x", "0.99x", "1.02x", "1.05x", "1.08x", "1.11x", "1.13x", "1.16x", "1.19x", "1.22x", "1.25x", "1.28x", "1.31x", "1.34x", "1.37x", "1.40x", "1.43x", "1.46x", "1.49x", "1.52x", "1.55x", "1.58x", "1.61x", "1.64x", "1.67x", "1.70x", "1.72x", "1.75x", "1.78x", "1.81x", "1.84x", "1.87x", "1.90x", "1.93x", "1.96x", "1.99x", "2.02x", "2.05x", "2.08x", "2.11x", "2.14x", "2.17x", "2.20x", "2.23x", "2.26x", "2.29x", "2.31x", "2.34x", "2.37x", "2.40x", "2.43x", "2.46x", "2.49x", "2.52x", "2.55x", "2.58x", "2.61x", "2.64x", "2.67x", "2.70x", "2.73x", "2.76x", "2.79x", "2.82x", "2.85x", "2.88x", "2.90x", "2.93x", "2.96x", "2.99x", "3.02x", "3.05x", "3.08x", "3.11x", "3.14x", "3.17x", "3.20x", "3.23x", "3.26x", "3.29x", "3.32x", "3.35x", "3.38x", "3.41x", "3.44x", "3.47x", "3.49x", "3.52x", "3.55x", "3.58x", "3.61x", "3.64x", "3.67x", "3.70x", "3.73x", "3.76x", "3.79x", "3.82x", "3.85x", "3.88x", "3.91x", "3.94x", "3.97x", "4.00x"] },
  5019: { unit: "Hz", values: ["0 Hz", "8.30 Hz", "16.7 Hz", "25.3 Hz", "34.0 Hz", "42.8 Hz", "51.8 Hz", "60.9 Hz", "70.1 Hz", "79.5 Hz", "89.0 Hz", "98.7 Hz", "109 Hz", "119 Hz", "129 Hz", "139 Hz", "150 Hz", "160 Hz", "171 Hz", "182 Hz", "194 Hz", "205 Hz", "217 Hz", "229 Hz", "241 Hz", "253 Hz", "266 Hz", "279 Hz", "292 Hz", "305 Hz", "318 Hz", "332 Hz", "346 Hz", "361 Hz", "375 Hz", "390 Hz", "406 Hz", "421 Hz", "437 Hz", "453 Hz", "470 Hz", "487 Hz", "504 Hz", "522 Hz", "540 Hz", "558 Hz", "577 Hz", "596 Hz", "616 Hz", "636 Hz", "657 Hz", "678 Hz", "700 Hz", "722 Hz", "745 Hz", "768 Hz", "792 Hz", "817 Hz", "842 Hz", "868 Hz", "895 Hz", "922 Hz", "950 Hz", "979 Hz", "1.01 kHz", "1.04 kHz", "1.07 kHz", "1.10 kHz", "1.14 kHz", "1.17 kHz", "1.21 kHz", "1.24 kHz", "1.28 kHz", "1.32 kHz", "1.36 kHz", "1.40 kHz", "1.45 kHz", "1.49 kHz", "1.54 kHz", "1.58 kHz", "1.63 kHz", "1.69 kHz", "1.74 kHz", "1.80 kHz", "1.85 kHz", "1.91 kHz", "1.98 kHz", "2.04 kHz", "2.11 kHz", "2.18 kHz", "2.26 kHz", "2.33 kHz", "2.42 kHz", "2.50 kHz", "2.59 kHz", "2.69 kHz", "2.79 kHz", "2.89 kHz", "3.00 kHz", "3.12 kHz", "3.24 kHz", "3.37 kHz", "3.51 kHz", "3.66 kHz", "3.82 kHz", "3.99 kHz", "4.17 kHz", "4.37 kHz", "4.58 kHz", "4.80 kHz", "5.05 kHz", "5.32 kHz", "5.61 kHz", "5.93 kHz", "6.28 kHz", "6.66 kHz", "7.09 kHz", "7.57 kHz", "8.11 kHz", "8.73 kHz", "9.43 kHz", "10.2 kHz", "11.2 kHz", "12.3 kHz", "13.6 kHz", "15.2 kHz", "17.2 kHz", "19.8 kHz"] },
  5020: { unit: "Q", values: ["Q 0.50", "Q 0.50", "Q 0.51", "Q 0.51", "Q 0.52", "Q 0.52", "Q 0.52", "Q 0.53", "Q 0.53", "Q 0.54", "Q 0.54", "Q 0.55", "Q 0.55", "Q 0.56", "Q 0.56", "Q 0.57", "Q 0.57", "Q 0.58", "Q 0.58", "Q 0.59", "Q 0.59", "Q 0.60", "Q 0.60", "Q 0.61", "Q 0.62", "Q 0.62", "Q 0.63", "Q 0.64", "Q 0.64", "Q 0.65", "Q 0.65", "Q 0.66", "Q 0.67", "Q 0.68", "Q 0.68", "Q 0.69", "Q 0.70", "Q 0.71", "Q 0.71", "Q 0.72", "Q 0.73", "Q 0.74", "Q 0.75", "Q 0.76", "Q 0.77", "Q 0.77", "Q 0.78", "Q 0.79", "Q 0.80", "Q 0.81", "Q 0.82", "Q 0.84", "Q 0.85", "Q 0.86", "Q 0.87", "Q 0.88", "Q 0.89", "Q 0.91", "Q 0.92", "Q 0.93", "Q 0.95", "Q 0.96", "Q 0.98", "Q 0.99", "Q 1.01", "Q 1.02", "Q 1.04", "Q 1.06", "Q 1.08", "Q 1.09", "Q 1.11", "Q 1.13", "Q 1.15", "Q 1.18", "Q 1.20", "Q 1.22", "Q 1.25", "Q 1.27", "Q 1.30", "Q 1.32", "Q 1.35", "Q 1.38", "Q 1.41", "Q 1.44", "Q 1.48", "Q 1.51", "Q 1.55", "Q 1.59", "Q 1.63", "Q 1.67", "Q 1.72", "Q 1.76", "Q 1.81", "Q 1.87", "Q 1.92", "Q 1.98", "Q 2.05", "Q 2.12", "Q 2.19", "Q 2.27", "Q 2.35", "Q 2.44", "Q 2.54", "Q 2.65", "Q 2.76", "Q 2.89", "Q 3.02", "Q 3.17", "Q 3.34", "Q 3.53", "Q 3.74", "Q 3.97", "Q 4.23", "Q 4.54", "Q 4.88", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25", "Q 25"] },
  5022: { unit: "dB", values: ["−8.0 dB", "−8.0 dB", "−7.9 dB", "−7.9 dB", "−7.8 dB", "−7.8 dB", "−7.7 dB", "−7.6 dB", "−7.5 dB", "−7.3 dB", "−7.2 dB", "−7.0 dB", "−6.9 dB", "−6.7 dB", "−6.5 dB", "−6.3 dB", "−6.1 dB", "−5.9 dB", "−5.7 dB", "−5.4 dB", "−5.2 dB", "−5.0 dB", "−4.7 dB", "−4.5 dB", "−4.2 dB", "−4.0 dB", "−3.7 dB", "−3.5 dB", "−3.2 dB", "−2.9 dB", "−2.7 dB", "−2.4 dB", "−2.1 dB", "−1.9 dB", "−1.6 dB", "−1.4 dB", "−1.1 dB", "−0.8 dB", "−0.6 dB", "−0.3 dB", "−0.0 dB", "+0.2 dB", "+0.5 dB", "+0.7 dB", "+1.0 dB", "+1.2 dB", "+1.5 dB", "+1.7 dB", "+2.0 dB", "+2.2 dB", "+2.5 dB", "+2.7 dB", "+3.0 dB", "+3.2 dB", "+3.4 dB", "+3.7 dB", "+3.9 dB", "+4.1 dB", "+4.4 dB", "+4.6 dB", "+4.8 dB", "+5.0 dB", "+5.2 dB", "+5.5 dB", "+5.7 dB", "+5.9 dB", "+6.1 dB", "+6.3 dB", "+6.5 dB", "+6.7 dB", "+6.9 dB", "+7.1 dB", "+7.3 dB", "+7.5 dB", "+7.7 dB", "+7.9 dB", "+8.1 dB", "+8.3 dB", "+8.5 dB", "+8.7 dB", "+8.9 dB", "+9.1 dB", "+9.3 dB", "+9.4 dB", "+9.6 dB", "+9.8 dB", "+10.0 dB", "+10.1 dB", "+10.3 dB", "+10.5 dB", "+10.7 dB", "+10.8 dB", "+11.0 dB", "+11.2 dB", "+11.3 dB", "+11.5 dB", "+11.7 dB", "+11.8 dB", "+12.0 dB", "+12.1 dB", "+12.3 dB", "+12.5 dB", "+12.6 dB", "+12.8 dB", "+12.9 dB", "+13.1 dB", "+13.2 dB", "+13.4 dB", "+13.5 dB", "+13.7 dB", "+13.8 dB", "+14.0 dB", "+14.1 dB", "+14.2 dB", "+14.4 dB", "+14.5 dB", "+14.7 dB", "+14.8 dB", "+14.9 dB", "+15.1 dB", "+15.2 dB", "+15.3 dB", "+15.5 dB", "+15.6 dB", "+15.7 dB", "+15.9 dB", "+16.0 dB", "+16.1 dB"] },
  5023: { unit: "Hz", values: ["2.9 h", "22 min", "6 min", "3 min", "0.012 Hz", "0.021 Hz", "0.033 Hz", "0.049 Hz", "0.070 Hz", "0.095 Hz", "0.13 Hz", "0.16 Hz", "0.21 Hz", "0.26 Hz", "0.32 Hz", "0.39 Hz", "0.47 Hz", "0.56 Hz", "0.65 Hz", "0.76 Hz", "0.88 Hz", "1.02 Hz", "1.16 Hz", "1.32 Hz", "1.49 Hz", "1.68 Hz", "1.88 Hz", "2.09 Hz", "2.33 Hz", "2.57 Hz", "2.84 Hz", "3.13 Hz", "3.43 Hz", "3.75 Hz", "4.09 Hz", "4.45 Hz", "4.83 Hz", "5.23 Hz", "5.66 Hz", "6.10 Hz", "6.57 Hz", "7.07 Hz", "7.58 Hz", "8.12 Hz", "8.69 Hz", "9.28 Hz", "9.90 Hz", "10.5 Hz", "11.2 Hz", "11.9 Hz", "12.7 Hz", "13.4 Hz", "14.2 Hz", "15.0 Hz", "15.9 Hz", "16.7 Hz", "17.7 Hz", "18.6 Hz", "19.6 Hz", "20.6 Hz", "21.6 Hz", "22.7 Hz", "23.8 Hz", "25.0 Hz", "26.2 Hz", "27.4 Hz", "28.7 Hz", "30.0 Hz", "31.3 Hz", "32.7 Hz", "34.1 Hz", "35.6 Hz", "37.1 Hz", "38.6 Hz", "40.2 Hz", "41.9 Hz", "43.5 Hz", "45.3 Hz", "47.0 Hz", "48.8 Hz", "50.7 Hz", "52.6 Hz", "54.5 Hz", "56.5 Hz", "58.6 Hz", "60.7 Hz", "62.8 Hz", "65.0 Hz", "67.2 Hz", "69.5 Hz", "71.9 Hz", "74.3 Hz", "76.7 Hz", "79.2 Hz", "81.8 Hz", "84.4 Hz", "87.0 Hz", "89.8 Hz", "92.5 Hz", "95.4 Hz", "98.3 Hz", "101 Hz", "104 Hz", "107 Hz", "110 Hz", "114 Hz", "117 Hz", "120 Hz", "124 Hz", "127 Hz", "130 Hz", "134 Hz", "138 Hz", "141 Hz", "145 Hz", "149 Hz", "153 Hz", "157 Hz", "161 Hz", "165 Hz", "169 Hz", "173 Hz", "177 Hz", "182 Hz", "186 Hz", "191 Hz", "195 Hz", "200 Hz"] },
  5025: { unit: "%", values: ["±0%", "±1%", "±2%", "±2%", "±3%", "±4%", "±5%", "±6%", "±6%", "±7%", "±8%", "±9%", "±9%", "±10%", "±11%", "±12%", "±13%", "±13%", "±14%", "±15%", "±16%", "±17%", "±17%", "±18%", "±19%", "±20%", "±20%", "±21%", "±22%", "±23%", "±24%", "±24%", "±25%", "±26%", "±27%", "±28%", "±28%", "±29%", "±30%", "±31%", "±31%", "±32%", "±33%", "±34%", "±35%", "±35%", "±36%", "±37%", "±38%", "±39%", "±39%", "±40%", "±41%", "±42%", "±43%", "±43%", "±44%", "±45%", "±46%", "±46%", "±47%", "±48%", "±49%", "±50%", "±50%", "±51%", "±52%", "±53%", "±54%", "±54%", "±55%", "±56%", "±57%", "±57%", "±58%", "±59%", "±60%", "±61%", "±61%", "±62%", "±63%", "±64%", "±65%", "±65%", "±66%", "±67%", "±68%", "±69%", "±69%", "±70%", "±71%", "±72%", "±72%", "±73%", "±74%", "±75%", "±76%", "±76%", "±77%", "±78%", "±79%", "±80%", "±80%", "±81%", "±82%", "±83%", "±83%", "±84%", "±85%", "±86%", "±87%", "±87%", "±88%", "±89%", "±90%", "±91%", "±91%", "±92%", "±93%", "±94%", "±94%", "±95%", "±96%", "±97%", "±98%", "±98%", "±99%", "±100%"] },
  5028: { unit: "deg", values: ["0°", "3°", "6°", "9°", "11°", "14°", "17°", "20°", "23°", "26°", "28°", "31°", "34°", "37°", "40°", "43°", "45°", "48°", "51°", "54°", "57°", "60°", "62°", "65°", "68°", "71°", "74°", "77°", "79°", "82°", "85°", "88°", "91°", "94°", "96°", "99°", "102°", "105°", "108°", "111°", "113°", "116°", "119°", "122°", "125°", "128°", "130°", "133°", "136°", "139°", "142°", "145°", "147°", "150°", "153°", "156°", "159°", "162°", "164°", "167°", "170°", "173°", "176°", "179°", "181°", "184°", "187°", "190°", "193°", "196°", "198°", "201°", "204°", "207°", "210°", "213°", "215°", "218°", "221°", "224°", "227°", "230°", "232°", "235°", "238°", "241°", "244°", "247°", "249°", "252°", "255°", "258°", "261°", "264°", "266°", "269°", "272°", "275°", "278°", "281°", "283°", "286°", "289°", "292°", "295°", "298°", "300°", "303°", "306°", "309°", "312°", "315°", "317°", "320°", "323°", "326°", "329°", "332°", "334°", "337°", "340°", "343°", "346°", "349°", "351°", "354°", "357°", "360°"] },
  5030: { unit: "dB", values: ["−∞ dB", "−42.1 dB", "−36.1 dB", "−32.5 dB", "−30.0 dB", "−28.1 dB", "−26.5 dB", "−25.2 dB", "−24.0 dB", "−23.0 dB", "−22.1 dB", "−21.2 dB", "−20.5 dB", "−19.8 dB", "−19.2 dB", "−18.6 dB", "−18.0 dB", "−17.5 dB", "−17.0 dB", "−16.5 dB", "−16.1 dB", "−15.6 dB", "−15.2 dB", "−14.8 dB", "−14.5 dB", "−14.1 dB", "−13.8 dB", "−13.4 dB", "−13.1 dB", "−12.8 dB", "−12.5 dB", "−12.2 dB", "−12.0 dB", "−11.7 dB", "−11.4 dB", "−11.2 dB", "−11.0 dB", "−10.7 dB", "−10.5 dB", "−10.3 dB", "−10.0 dB", "−9.8 dB", "−9.6 dB", "−9.4 dB", "−9.2 dB", "−9.0 dB", "−8.8 dB", "−8.6 dB", "−8.5 dB", "−8.3 dB", "−8.1 dB", "−7.9 dB", "−7.8 dB", "−7.6 dB", "−7.4 dB", "−7.3 dB", "−7.1 dB", "−7.0 dB", "−6.8 dB", "−6.7 dB", "−6.5 dB", "−6.4 dB", "−6.2 dB", "−6.1 dB", "−6.0 dB", "−5.8 dB", "−5.7 dB", "−5.6 dB", "−5.4 dB", "−5.3 dB", "−5.2 dB", "−5.1 dB", "−4.9 dB", "−4.8 dB", "−4.7 dB", "−4.6 dB", "−4.5 dB", "−4.3 dB", "−4.2 dB", "−4.1 dB", "−4.0 dB", "−3.9 dB", "−3.8 dB", "−3.7 dB", "−3.6 dB", "−3.5 dB", "−3.4 dB", "−3.3 dB", "−3.2 dB", "−3.1 dB", "−3.0 dB", "−2.9 dB", "−2.8 dB", "−2.7 dB", "−2.6 dB", "−2.5 dB", "−2.4 dB", "−2.3 dB", "−2.3 dB", "−2.2 dB", "−2.1 dB", "−2.0 dB", "−1.9 dB", "−1.8 dB", "−1.7 dB", "−1.7 dB", "−1.6 dB", "−1.5 dB", "−1.4 dB", "−1.3 dB", "−1.2 dB", "−1.2 dB", "−1.1 dB", "−1.0 dB", "−0.9 dB", "−0.9 dB", "−0.8 dB", "−0.7 dB", "−0.6 dB", "−0.6 dB", "−0.5 dB", "−0.4 dB", "−0.3 dB", "−0.3 dB", "−0.2 dB", "−0.1 dB", "−0.1 dB", "0.0 dB"] },
  5031: { unit: "L/R", values: ["L100%", "L98%", "L97%", "L95%", "L94%", "L92%", "L90%", "L89%", "L87%", "L86%", "L84%", "L83%", "L81%", "L79%", "L78%", "L76%", "L75%", "L73%", "L71%", "L70%", "L68%", "L67%", "L65%", "L63%", "L62%", "L60%", "L59%", "L57%", "L56%", "L54%", "L52%", "L51%", "L49%", "L48%", "L46%", "L44%", "L43%", "L41%", "L40%", "L38%", "L37%", "L35%", "L33%", "L32%", "L30%", "L29%", "L27%", "L25%", "L24%", "L22%", "L21%", "L19%", "L17%", "L16%", "L14%", "L13%", "L11%", "L10%", "L8%", "L6%", "L5%", "L3%", "L2%", "C", "R2%", "R3%", "R5%", "R6%", "R8%", "R9%", "R11%", "R13%", "R14%", "R16%", "R17%", "R19%", "R20%", "R22%", "R23%", "R25%", "R27%", "R28%", "R30%", "R31%", "R33%", "R34%", "R36%", "R38%", "R39%", "R41%", "R42%", "R44%", "R45%", "R47%", "R48%", "R50%", "R52%", "R53%", "R55%", "R56%", "R58%", "R59%", "R61%", "R63%", "R64%", "R66%", "R67%", "R69%", "R70%", "R72%", "R73%", "R75%", "R77%", "R78%", "R80%", "R81%", "R83%", "R84%", "R86%", "R88%", "R89%", "R91%", "R92%", "R94%", "R95%", "R97%", "R98%", "R100%"] },
  5032: { unit: "Hz", values: ["0 Hz", "61.8 Hz", "124 Hz", "188 Hz", "252 Hz", "317 Hz", "383 Hz", "450 Hz", "518 Hz", "586 Hz", "656 Hz", "727 Hz", "798 Hz", "871 Hz", "945 Hz", "1.02 kHz", "1.10 kHz", "1.17 kHz", "1.25 kHz", "1.33 kHz", "1.41 kHz", "1.49 kHz", "1.57 kHz", "1.66 kHz", "1.74 kHz", "1.83 kHz", "1.92 kHz", "2.01 kHz", "2.10 kHz", "2.19 kHz", "2.29 kHz", "2.38 kHz", "2.48 kHz", "2.58 kHz", "2.68 kHz", "2.78 kHz", "2.88 kHz", "2.99 kHz", "3.09 kHz", "3.20 kHz", "3.31 kHz", "3.43 kHz", "3.54 kHz", "3.66 kHz", "3.78 kHz", "3.90 kHz", "4.02 kHz", "4.15 kHz", "4.28 kHz", "4.41 kHz", "4.54 kHz", "4.67 kHz", "4.81 kHz", "4.95 kHz", "5.10 kHz", "5.24 kHz", "5.39 kHz", "5.55 kHz", "5.70 kHz", "5.86 kHz", "6.03 kHz", "6.19 kHz", "6.36 kHz", "6.53 kHz", "6.71 kHz", "6.89 kHz", "7.08 kHz", "7.27 kHz", "7.46 kHz", "7.66 kHz", "7.86 kHz", "8.07 kHz", "8.29 kHz", "8.50 kHz", "8.73 kHz", "8.96 kHz", "9.19 kHz", "9.43 kHz", "9.68 kHz", "9.94 kHz", "10.2 kHz", "10.5 kHz", "10.7 kHz", "11.0 kHz", "11.3 kHz", "11.6 kHz", "11.9 kHz", "12.2 kHz", "12.6 kHz", "12.9 kHz", "13.3 kHz", "13.6 kHz", "14.0 kHz", "14.4 kHz", "14.8 kHz", "15.2 kHz", "15.6 kHz", "16.0 kHz", "16.5 kHz", "17.0 kHz", "17.4 kHz", "18.0 kHz", "18.5 kHz", "19.0 kHz", "19.6 kHz", "20.2 kHz", "20.8 kHz", "21.4 kHz", "22.1 kHz", "22.8 kHz", "23.5 kHz", "24.3 kHz", "25.1 kHz", "25.9 kHz", "26.8 kHz", "27.7 kHz", "28.7 kHz", "29.7 kHz", "30.8 kHz", "32.0 kHz", "33.2 kHz", "34.5 kHz", "35.8 kHz", "37.3 kHz", "38.8 kHz", "40.5 kHz", "42.2 kHz", "44.1 kHz"] },
  5033: { unit: "dB", values: ["−0.1 dB", "+0.0 dB", "+0.1 dB", "+0.3 dB", "+0.4 dB", "+0.5 dB", "+0.7 dB", "+0.8 dB", "+1.0 dB", "+1.1 dB", "+1.2 dB", "+1.4 dB", "+1.5 dB", "+1.6 dB", "+1.8 dB", "+1.9 dB", "+2.1 dB", "+2.2 dB", "+2.3 dB", "+2.5 dB", "+2.6 dB", "+2.8 dB", "+2.9 dB", "+3.0 dB", "+3.2 dB", "+3.3 dB", "+3.5 dB", "+3.6 dB", "+3.8 dB", "+3.9 dB", "+4.0 dB", "+4.2 dB", "+4.3 dB", "+4.5 dB", "+4.6 dB", "+4.8 dB", "+4.9 dB", "+5.1 dB", "+5.2 dB", "+5.4 dB", "+5.5 dB", "+5.7 dB", "+5.8 dB", "+6.0 dB", "+6.1 dB", "+6.3 dB", "+6.4 dB", "+6.6 dB", "+6.8 dB", "+6.9 dB", "+7.1 dB", "+7.2 dB", "+7.4 dB", "+7.6 dB", "+7.7 dB", "+7.9 dB", "+8.1 dB", "+8.2 dB", "+8.4 dB", "+8.6 dB", "+8.7 dB", "+8.9 dB", "+9.1 dB", "+9.3 dB", "+9.5 dB", "+9.6 dB", "+9.8 dB", "+10.0 dB", "+10.2 dB", "+10.4 dB", "+10.6 dB", "+10.8 dB", "+11.0 dB", "+11.2 dB", "+11.4 dB", "+11.6 dB", "+11.8 dB", "+12.0 dB", "+12.2 dB", "+12.4 dB", "+12.7 dB", "+12.9 dB", "+13.1 dB", "+13.3 dB", "+13.6 dB", "+13.8 dB", "+14.1 dB", "+14.3 dB", "+14.6 dB", "+14.8 dB", "+15.1 dB", "+15.4 dB", "+15.6 dB", "+15.9 dB", "+16.2 dB", "+16.5 dB", "+16.8 dB", "+17.1 dB", "+17.5 dB", "+17.8 dB", "+18.1 dB", "+18.5 dB", "+18.9 dB", "+19.2 dB", "+19.6 dB", "+20.0 dB", "+20.5 dB", "+20.9 dB", "+21.4 dB", "+21.9 dB", "+22.4 dB", "+22.9 dB", "+23.5 dB", "+24.1 dB", "+24.7 dB", "+25.4 dB", "+26.1 dB", "+26.9 dB", "+27.8 dB", "+28.7 dB", "+29.8 dB", "+31.0 dB", "+32.3 dB", "+34.0 dB", "+35.9 dB", "+38.5 dB", "+42.0 dB", "+48.1 dB"] }
}, ga = [{ id: 0, symbol: "voice", name: "Voice", kind: "enum", min: 0, max: 4, default: 0, labels: ["Kick", "Tom", "Snare", "Cymbal", "HiHat"] }, { id: 1, symbol: "key_track", name: "Key Track", kind: "toggle", min: 0, max: 1, default: 1, labels: ["Off", "On"] }, { id: 2, symbol: "gain", name: "Gain", kind: "int", min: -24, max: 12, default: 0, unit: "dB" }, { id: 3, symbol: "tempo", name: "Tempo", kind: "int", min: 20, max: 300, default: 120, unit: "BPM" }], va = /* @__PURE__ */ JSON.parse('[{"index":0,"id":"kick","name":"Kick","params":[{"id":1000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-29},{"id":1001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":1002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":1003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":1004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":1005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":21},{"id":1006,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":46},{"id":1007,"symbol":"pitch_decay","name":"Pitch Dec","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":26},{"id":1008,"symbol":"pitch_slope","name":"Pitch Slp","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":22},{"id":1009,"symbol":"pitch_amount","name":"Pitch Amt","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":44},{"id":1010,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":1011,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":1012,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":1013,"symbol":"fm_amount","name":"FM Amt","section":"fm","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":1014,"symbol":"fm_freq","name":"FM Freq","section":"fm","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":1015,"symbol":"fm_wave","name":"FM Wave","section":"fm","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":1016,"symbol":"fm_mode","name":"FM Mode","section":"fm","page":3,"kind":"enum","min":0,"max":1,"default":0,"labels":["FM","Mix"]},{"id":1017,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":1018,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":1019,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":1020,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":127},{"id":1021,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":1022,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":0,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":1023,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":1024,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":1025,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":1026,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":1027,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":1028,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":1029,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":1030,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":1031,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":1032,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":1033,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":1034,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":1,"id":"tom","name":"Tom","params":[{"id":2000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-19},{"id":2001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":2002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":2003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":2004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":2005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":13},{"id":2006,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":11},{"id":2007,"symbol":"pitch_decay","name":"Pitch Dec","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":93},{"id":2008,"symbol":"pitch_slope","name":"Pitch Slp","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":10},{"id":2009,"symbol":"pitch_amount","name":"Pitch Amt","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":14},{"id":2010,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":2011,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":2012,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":2013,"symbol":"fm_amount","name":"FM Amt","section":"fm","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":2014,"symbol":"fm_freq","name":"FM Freq","section":"fm","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":2015,"symbol":"fm_wave","name":"FM Wave","section":"fm","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":2016,"symbol":"fm_mode","name":"FM Mode","section":"fm","page":3,"kind":"enum","min":0,"max":1,"default":0,"labels":["FM","Mix"]},{"id":2017,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":2018,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":2019,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":2020,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":127},{"id":2021,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":2022,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":0,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":2023,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":2024,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":2025,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":2026,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":2027,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":2028,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":2029,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":2030,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":2031,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":2032,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":2033,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":2034,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":2,"id":"snare","name":"Snare","params":[{"id":3000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-15},{"id":3001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":1},{"id":3002,"symbol":"noise_freq","name":"Noise Frq","section":"noise","page":0,"kind":"int","min":0,"max":127,"default":127},{"id":3003,"symbol":"noise_mix","name":"Noise Mix","section":"noise","page":0,"kind":"int","min":0,"max":127,"default":61},{"id":3004,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":1,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":3005,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":3006,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":3007,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":10},{"id":3008,"symbol":"amp_repeat","name":"Repeat","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":3009,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":10},{"id":3010,"symbol":"pitch_decay","name":"Pitch Dec","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":14},{"id":3011,"symbol":"pitch_slope","name":"Pitch Slp","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":15},{"id":3012,"symbol":"pitch_amount","name":"Pitch Amt","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":81},{"id":3013,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Noise Freq","Noise Mix","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":3014,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":3015,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":3016,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":3017,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":3018,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":3019,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":127},{"id":3020,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":3021,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":0,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":3022,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":3023,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":3024,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":3025,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":3026,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":3027,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":3028,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":3029,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Noise Freq","Noise Mix","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":3030,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":3031,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":3032,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":3033,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":3,"id":"cymbal","name":"Cymbal","params":[{"id":4000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":67},{"id":4001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":4002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":4,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":4003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":4004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":4005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":107},{"id":4006,"symbol":"amp_repeat","name":"Repeat","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":4007,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":4008,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":4009,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":4010,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":4011,"symbol":"mod1_freq","name":"1 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":4012,"symbol":"mod2_freq","name":"2 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":4013,"symbol":"mod1_gain","name":"1 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":4014,"symbol":"mod2_gain","name":"2 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":4015,"symbol":"mod1_wave","name":"1 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":4016,"symbol":"mod2_wave","name":"2 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":4017,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":4018,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":4019,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":4020,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":68},{"id":4021,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":4022,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":1,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":4023,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":4024,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":4025,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":4026,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":4027,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":4028,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":4029,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":4030,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":4031,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":4032,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":4033,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":4034,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":4,"id":"hihat","name":"HiHat","params":[{"id":5000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-10},{"id":5001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":5002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":5003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":5004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":5005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":5},{"id":5006,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":6},{"id":5007,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":5008,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":5009,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":5010,"symbol":"mod1_freq","name":"1 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":-4},{"id":5011,"symbol":"mod2_freq","name":"2 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":67},{"id":5012,"symbol":"mod1_gain","name":"1 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":127},{"id":5013,"symbol":"mod2_gain","name":"2 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":127},{"id":5014,"symbol":"mod1_wave","name":"1 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":5015,"symbol":"mod2_wave","name":"2 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":5016,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":5017,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":5018,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":5019,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":104},{"id":5020,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":5021,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":1,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":5022,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":5023,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":5024,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":5025,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":5026,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":5027,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":5028,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":5029,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":5030,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":5031,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":5032,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":5033,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]}]'), Mn = {
  global: ga,
  voices: va
}, Be = { voice: 0, keyTrack: 1, gain: 2, tempo: 3 }, xa = Mn.global, ft = Mn.voices, w1 = [...xa, ...ft.flatMap((e) => e.params)], Yt = new Map(w1.map((e) => [e.id, e]));
function Q1() {
  const e = {};
  for (const t of w1) e[t.id] = t.default;
  return e;
}
function c1(e, t) {
  const s = Yt.get(e);
  return !s || !Number.isFinite(t) ? NaN : Math.min(s.max, Math.max(s.min, Math.round(t)));
}
function ya(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e, s = t && typeof t == "object" && "values" in t ? t.values : t;
  if (!s || typeof s != "object") throw new Error("LXR state must be an object of parameter values");
  const i = Q1();
  for (const [n, o] of Object.entries(s)) {
    const a = c1(Number(n), Number(o));
    Number.isNaN(a) || (i[Number(n)] = a);
  }
  return i;
}
function fi(e, t) {
  const s = {};
  for (const i of w1) {
    const n = e[i.id];
    n !== void 0 && n !== i.default && (s[String(i.id)] = n);
  }
  return { format: "lxr-browser", version: 1, ...t ? { name: t } : {}, values: s };
}
const Pn = Ba;
function Gs(e, t) {
  var n;
  if (e.labels && e.kind !== "int") return e.labels[t] ?? String(t);
  const s = (n = Pn[e.id]) == null ? void 0 : n.values[t - e.min];
  if (s !== void 0) return s;
  const i = e.min < 0 && t > 0 ? `+${t}` : String(t);
  return e.unit ? `${i} ${e.unit}` : i;
}
function ba(e, t, s) {
  var l, H;
  const i = (l = Pn[e.id]) == null ? void 0 : l.values;
  if (!i) return Number.parseFloat(t);
  const n = ((H = Js(i[s - e.min] ?? "")) == null ? void 0 : H.unit) ?? "", o = Js(t, n);
  if (!o) return NaN;
  let a = NaN, r = 1 / 0;
  return i.forEach((c, z) => {
    const u = Js(c);
    if (!u) return;
    const k = Math.abs(u.base - o.base);
    k < r && (r = k, a = e.min + z);
  }), a;
}
const _a = { ms: 1e-3, s: 1, hz: 1, khz: 1e3 };
function Js(e, t = "") {
  const s = /^\s*([+-]?\d*\.?\d+)\s*([a-z%]*)/i.exec(e.replace(/\u2212/g, "-"));
  if (!s) return null;
  const i = (s[2] || t).toLowerCase(), n = Number.parseFloat(s[1]) * (_a[i] ?? 1);
  return Number.isFinite(n) ? { base: n, unit: i } : null;
}
const wa = (e, t) => e.kind === "param" ? t.kind === "param" && e.id === t.id : t.kind === "algorithm" && e.voice === t.voice, Zt = Symbol("lxr-editor");
function Qa(e) {
  const t = /* @__PURE__ */ ws(Q1()), s = /* @__PURE__ */ et("Init"), i = /* @__PURE__ */ et(0), n = /* @__PURE__ */ et(null), o = /* @__PURE__ */ et(null), a = /* @__PURE__ */ new Map();
  let r = !1, l = 1, H = null;
  function c() {
    if (r = !1, !a.size) return;
    const u = [...a].map(([k, _]) => ({ id: k, value: _ }));
    a.clear(), e.parameters(u, H ?? l++);
  }
  function z(u) {
    for (const [k, _] of Object.entries(u)) t[Number(k)] = _;
  }
  return {
    values: t,
    presetName: s,
    activity: i,
    history: n,
    hover: o,
    setHover(u, k = !1) {
      if (k) {
        o.value && u && wa(o.value, u) && (o.value = null);
        return;
      }
      o.value = u;
    },
    requestHistory: (u) => e.history(u),
    beginGesture() {
      c(), H = l++;
    },
    endGesture() {
      c(), H = null;
    },
    /** A user edit: stored and reported to the host (batched per task). */
    set(u, k) {
      const _ = c1(u, k);
      Number.isNaN(_) || t[u] === _ || (t[u] = _, a.set(u, _), r || (r = !0, queueMicrotask(c)));
    },
    /** A user-chosen whole patch (preset, Init): replaces everything and reports it. */
    applyValues(u, k) {
      a.clear(), z(u), s.value = k, e.preset(fi(t, k));
    },
    // Host-facing, silent.
    loadState(u) {
      z(ya(u));
      const k = typeof u == "string" ? JSON.parse(u) : u;
      s.value = k && typeof k.name == "string" ? k.name : "Untitled";
    },
    setParameters(u) {
      for (const { id: k, value: _ } of u) {
        if (!Yt.has(k)) continue;
        const R = c1(k, _);
        Number.isNaN(R) || (t[k] = R);
      }
    },
    getState() {
      return fi(t, s.value);
    },
    getParameterValues() {
      const u = {};
      for (const [k, _] of Object.entries(t)) u[k] = _;
      return u;
    }
  };
}
const La = { class: "visual" }, Ra = {
  key: 0,
  class: "seg"
}, Fa = ["aria-pressed", "onClick"], Sa = ["aria-label", "value"], Oa = ["value"], Ma = { class: "kname" }, hi = /* @__PURE__ */ Rs({
  __name: "Choice",
  props: {
    id: {},
    name: {},
    width: {}
  },
  setup(e) {
    const t = e, s = it(Zt), i = oe(() => Yt.get(t.id)), n = oe(() => t.name ?? i.value.name), o = oe(() => i.value.labels ?? []), a = oe(() => o.value.length === 2 && o.value.every((l) => l.length <= 4)), r = () => ({ kind: "param", id: t.id, name: n.value });
    return (l, H) => (q(), I("div", {
      class: "ctl choice",
      style: Ut(e.width ? { width: `${e.width}px` } : void 0),
      onPointerenter: H[1] || (H[1] = (c) => M(s).setHover(r())),
      onPointerleave: H[2] || (H[2] = (c) => M(s).setHover(r(), !0)),
      onFocusin: H[3] || (H[3] = (c) => M(s).setHover(r()))
    }, [
      T("div", La, [
        a.value ? (q(), I("span", Ra, [
          (q(!0), I(se, null, Ze(o.value, (c, z) => (q(), I("button", {
            key: z,
            "aria-pressed": M(s).values[e.id] === z,
            onClick: (u) => M(s).set(e.id, z)
          }, re(c), 9, Fa))), 128))
        ])) : (q(), I("select", {
          key: 1,
          "aria-label": n.value,
          value: M(s).values[e.id],
          onChange: H[0] || (H[0] = (c) => M(s).set(e.id, Number(c.target.value)))
        }, [
          (q(!0), I(se, null, Ze(o.value, (c, z) => (q(), I("option", {
            key: z,
            value: z
          }, re(c), 9, Oa))), 128))
        ], 40, Sa))
      ]),
      T("div", Ma, re(n.value), 1)
    ], 36));
  }
}), Pa = /* @__PURE__ */ JSON.parse(`{"kick":{"algorithm":"A main oscillator (Coarse/Fine, key-tracked) is swept down from a higher start pitch by a decaying pitch envelope; that falling sweep into a low, steady tone is what makes it a kick. A second FM oscillator either frequency-modulates it (depth fading with the pitch envelope) or is mixed in, and a transient (sampled click or a pitch Snap) is added on the attack. The sum goes through a drivable multimode filter, then the amp envelope, velocity, the Drive waveshaper, Volume, sample-rate reduction and pan.","params":{"osc_coarse":"Base pitch of the main oscillator in semitone steps (tracks the played note around C4). Set it low (around 40–60 Hz) for the body of the kick; the pitch sweep falls back to this pitch.","osc_fine":"Detunes the main oscillator by up to about half a semitone either way. Use it to tune the kick's body to the track's key.","osc_wave":"Waveform of the main oscillator. Sine gives a clean, round 808-style body; Triangle, Saw, Square and PWM add harmonics and buzz; Noise turns the pitch sweep into a noisy burst.","osc_pwm":"Pulse width of the PWM waveform, used by both the main and the FM oscillator. Only heard when a wave is set to PWM; near zero the pulse thins out to silence.","amp_attack":"Fade-in time of the amp envelope before the decay starts. Keep it at minimum for a hard kick hit; longer values soften the attack and swallow the pitch sweep. At maximum the voice never opens.","amp_decay":"Length of the amp envelope's fade-out, which sets how long the kick rings: short for a tight thump, long for a booming 808 tail. At maximum the note holds forever.","amp_slope":"Shape of the amp decay curve, not its length. Negative drops fast then trails off (snappy, exponential); positive holds the level and then falls off sharply near the end (punchy, gated).","pitch_decay":"How long the pitch sweep takes to fall back to the base pitch: short for a tight thump, long for a laser-like zap. In FM mode it also sets how fast the FM fades.","pitch_slope":"Curve of the pitch sweep. Negative drops quickly then glides into the base pitch (classic kick punch); positive holds the high pitch longer and then drops abruptly.","pitch_amount":"How far above the base pitch each hit starts before sweeping down: the thump and punch of the kick. Zero gives a flat, tonal hit.","velo_dest":"Which parameter note velocity modulates (in addition to Velo>Vol). Off disables velocity modulation.","velo_amount":"Depth of velocity modulation on the Velo Dest parameter: hard hits push it up and soft hits pull it down around the knob setting, by up to this fraction of its range.","velo_volume":"When On, note velocity also scales the kick's level, so soft hits are quieter.","fm_amount":"FM mode: depth of the FM oscillator's modulation of the main oscillator, fading with the pitch envelope for a bright, metallic attack. Mix mode: crossfade from main to FM oscillator.","fm_freq":"Pitch of the FM oscillator in semitone steps (tracks the played note but is not swept by the pitch envelope). Low settings give a growling wobble; higher ones add clangy overtones to the attack.","fm_wave":"Waveform of the FM oscillator. Sine gives smooth FM; harsher waves give noisier, grittier modulation.","fm_mode":"FM: the FM oscillator modulates the main oscillator and is not heard directly. Mix: both oscillators are added together, with FM Amt setting the balance.","trans_wave":"Attack transient added to each hit. Snap adds a brief extra pitch spike; Offset starts the oscillator mid-cycle for a click; the rest mix in a short sampled click or hit before the filter.","trans_volume":"Level of the transient: loudness of a sampled transient, depth of the Snap pitch spike, or how far the Offset mode shifts the oscillator's start phase.","trans_freq":"Playback speed of the transient sample (higher is shorter and brighter); for Snap it sets how fast the pitch spike dies away.","filter_freq":"Cutoff of the filter that the oscillators and transient pass through, before the amp envelope. Lower it to darken the click and attack; for highpass, raise it to thin out the body.","filter_reso":"Resonance of the filter: emphasizes frequencies near the cutoff. High settings make the filter ring at the cutoff pitch.","filter_type":"Filter response. Lowpass, Highpass, Bandpass, Unity BP, Notch and Peak are state-variable filter outputs; Lowpass 2 is a simpler 2-pole lowpass that handles kick transients more gently; Off bypasses the filter.","filter_drive":"Gain into the filter's soft clipper. Low values keep it clean (slightly quieter); high values saturate before filtering for a thicker, rounder kick.","lfo_rate":"Speed of the voice's LFO when LFO Sync is Off. When Sync is on, the tempo division sets the speed and this knob is ignored.","lfo_sync":"Locks the LFO speed to the tempo as a note division; Off uses LFO Rate.","lfo_amount":"How far the LFO pushes its destination parameter up and down around the knob's setting, as a fraction of that parameter's range.","lfo_wave":"Shape of the LFO cycle (sine, triangle, ramps, square, random steps, exponential ramps).","lfo_retrigger":"When On, every kick hit restarts the LFO at LFO Phase, so the modulation is the same on each hit; Off lets it run free.","lfo_offset":"Where in its cycle the LFO restarts on each hit. Only matters when LFO Retrg is On.","lfo_target":"Which kick parameter the LFO modulates. Off disables the LFO.","volume":"Output level of the kick, applied after the amp envelope and Drive.","pan":"Stereo position (equal-power). A change takes effect on the next hit.","decimation":"Sample-rate reduction after Volume: holds samples to lower the effective sample rate, adding aliasing grit. Full is clean; very low settings turn the kick into crushed, buzzy steps.","drive":"Waveshaping distortion after the amp envelope: boosts quiet parts and rounds off peaks, making the kick louder, fatter and longer-sounding. The display shows the boost for quiet signals."}},"tom":{"algorithm":"One oscillator (Sine, Triangle, Saw, Square, Noise or PWM) is the drum's body; at each hit a pitch envelope throws its pitch up and sweeps it back down, the falling 'doom' that makes it a tom, while a second oscillator either FM-modulates the body (with depth fading on that same envelope) or is mixed in, and a transient generator adds a click sample, pitch snap or phase offset. The sum goes through a driven resonant filter, then the amp envelope (attack, decay, slope), velocity, a waveshaping Drive and Volume, and finally a sample-rate decimator and the pan.","params":{"osc_coarse":"Base pitch of the body oscillator in semitone steps: the note the pitch sweep falls back to. With Key Track on, played notes transpose it from C4.","osc_fine":"Detunes the body oscillator by up to about half a semitone either way, for tuning the tom between Coarse steps.","osc_wave":"Body oscillator shape: Sine for a round, deep tom; Triangle, Saw and Square add harmonics for a brighter, synthetic tone; Noise gives pitched digital noise; PWM is a pulse set by PWM.","osc_pwm":"Pulse width of the PWM waveform (body and FM oscillators); only heard when a wave is set to PWM. Near zero the pulse thins to silence; 50% is a square.","amp_attack":"Fade-in of the amp envelope before the decay starts. Zero gives the instant strike a tom needs; longer values soften or swell the hit.","amp_decay":"Length of the amp envelope's fall from full level to silence: how long the tom rings. At maximum it never fades.","amp_slope":"Curve of the amp decay over the same length: negative drops fast and leaves a long quiet tail (snappy, natural); positive holds the level and falls late (boomy, gated).","pitch_decay":"How long the pitch sweep takes to fall from its peak back to the Coarse pitch. FM depth fades on the same envelope, so this also times the FM bite.","pitch_slope":"Curve of the pitch sweep: negative gives a quick drop with a slow glide at the end, positive holds the high pitch longer before it falls.","pitch_amount":"How far above the base pitch each hit starts before sweeping down over Pitch Decay. A little gives the classic tom drop; a lot gives a laser-like zap.","velo_dest":"Which parameter key velocity modulates: hard hits push it above its knob setting, soft hits below, by Velo Amt.","velo_amount":"Depth of velocity modulation on Velo Dest, as a share of that parameter's full range: hard hits add, soft hits subtract.","velo_volume":"On: velocity scales the voice's loudness (proportional to velocity). Off: every hit plays at full level.","fm_amount":"FM mode: how hard the FM oscillator bends the body's waveform (brighter, more metallic), fading with the pitch envelope. Mix mode: a crossfade from body to FM oscillator.","fm_freq":"Pitch of the FM oscillator; it follows the keyboard like Coarse but is not swept by the pitch envelope. Its ratio to the body pitch sets the FM timbre, or the second tone in Mix.","fm_wave":"Waveform of the FM oscillator; richer shapes give harsher FM sidebands, or a brighter second tone in Mix mode.","fm_mode":"FM: the second oscillator modulates the body's phase. Mix: the two oscillators are summed, balanced by FM Amt, for two-tone toms.","trans_wave":"Attack transient: Snap adds a brief upward pitch spike to the body, Offset starts the body mid-cycle for a click, the rest add a short one-shot sample (click, rim, kick...) before the filter.","trans_volume":"Strength of the transient: the sample's level, the depth of the Snap pitch spike, or how far into the cycle Offset starts the body.","trans_freq":"Playback speed of the transient sample (slower is longer and duller, faster is shorter and sharper); with Snap, how quickly the pitch spike dies away.","filter_freq":"Cutoff of the voice filter, which sits after the oscillators and transient and before the amp envelope. Lower it to darken the tom; with Highpass or Bandpass it thins it.","filter_reso":"Resonance of the filter: boosts and rings at the cutoff, whistling at high settings. Has no effect while Cutoff is fully open, or on Lowpass 2 as a Q.","filter_type":"Filter mode: Lowpass, Highpass, Bandpass, Unity-gain Bandpass, Notch, Peak, Lowpass 2 (a simpler 2-pole lowpass that keeps punchy attacks clean), or Off to bypass.","filter_drive":"Input gain into the filter's soft clipper: higher values saturate the tom on its way into the filter, thickening it and squashing the attack.","lfo_rate":"Free-running speed of the voice's LFO; used only when LFO Sync is Off.","lfo_sync":"Locks the LFO to the tempo as a note length (4 bars down to 1/32); Off uses LFO Rate.","lfo_amount":"How far the LFO moves its destination above and below the knob setting, as a share of that parameter's full range.","lfo_wave":"LFO shape: Sine, Triangle, Saw Up/Down, Square, Random (a new value each cycle) or Exp Up/Down (curved ramps).","lfo_retrigger":"On: each hit restarts the LFO at LFO Phase, so every tom hit gets the same movement. Off: it runs freely across hits.","lfo_offset":"Where in its cycle the LFO restarts on each hit; only matters with LFO Retrg On.","lfo_target":"The parameter the LFO modulates.","volume":"Output level of the voice, applied after Drive and before the decimator and pan.","pan":"Equal-power stereo position, latched at each hit: moving it affects the next hit, not one already ringing.","decimation":"Sample-rate reducer at the very end of the chain: lower settings hold each sample longer, adding aliasing grit and lo-fi buzz. Fully up is clean.","drive":"Waveshaper after the amp envelope and velocity: lifts quiet parts and rounds the peaks, so the tom gets fatter and its tail rings louder. Shown as gain on quiet signal."}},"snare":{"algorithm":"Two sources: a tuned tone oscillator (the drum body) whose pitch starts high and sweeps down onto Coarse via the pitch envelope, and a sample-and-hold white-noise generator (the snare wires) that alone passes through the multimode filter. Noise Mix crossfades the two, an optional click/snap transient is added on top, then one amp envelope (with Repeat for multi-hit claps) and Volume shape the sum before the Drive waveshaper, sample-rate reduction (Decimate) and pan. The bright, filtered noise burst over a short pitched thump is what reads as a snare; short Attack-spaced repeats on mostly-noise make it a clap.","params":{"osc_coarse":"Base pitch of the tone oscillator (the snare's body), in semitones from the played note; the pitch envelope sweeps down onto this pitch. The noise is not tuned by it.","osc_fine":"Detunes the tone oscillator by up to about half a semitone either way, for tuning the body against other drums.","noise_freq":"How often the noise generator picks a new random value: high gives bright, full-band snare wires, low darker and grainier noise. Not transposed by the played note.","noise_mix":"Balance between tone oscillator and filtered noise: low is all body, high is all wires. The two are crossfaded before the click transient and amp envelope are applied.","osc_wave":"Waveform of the tone oscillator. Sine gives a clean drum body; brighter waves add harmonics; Noise turns the body into a second, unfiltered noise source; PWM uses the PWM control.","osc_pwm":"Pulse width of the tone oscillator when Wave is PWM (no effect otherwise). Fully down the pulse cancels to silence; up gives a square-like hollow tone.","amp_attack":"Fade-in time of the amp envelope shared by tone, noise and transient. With Repeat on it instead sets the length of (and spacing between) the repeated hits.","amp_decay":"Length of the amp envelope's decay for the whole voice: short for tight snares, long for ringing ones. Slope decides how much of that time is audible.","amp_repeat":"Retriggers the amp envelope several times before the main decay, each hit lasting the Attack time: the classic clap. Shown as the total number of hits including the final decay.","amp_slope":"Curve of the amp envelope: negative drops quickly then tails off (snappy, exponential), centre is linear, positive holds loud and cuts off near the end (gated).","pitch_decay":"How long the tone oscillator takes to fall from its raised start pitch down to Coarse. Short gives a click-like snap, long a falling 'pew'.","pitch_slope":"Curve of the pitch sweep: negative drops fast then settles (natural drum), positive stays high and falls late. Centre is a straight sweep.","pitch_amount":"How far above Coarse the tone oscillator starts on each hit before Pitch Decay pulls it down; this is the snap/punch of the drum body. No effect on the noise.","velo_dest":"Which parameter velocity modulates (in addition to Velo>Vol). The chosen control is pushed up by hard hits and down by soft ones.","velo_amount":"How far velocity moves the Velo Dest parameter, either side of its knob setting: a hard hit raises it, a soft hit lowers it, a medium hit leaves it.","velo_volume":"When on, playing velocity scales the voice's loudness; when off every hit plays at full level.","trans_wave":"Attack transient: Snap briefly kicks the tone oscillator's pitch up; Offset starts it mid-cycle for a click; the rest are short one-shot samples added unfiltered on top.","trans_volume":"Strength of the transient: sample level for the sample types, depth of the pitch kick for Snap, start-phase offset for Offset.","trans_freq":"Playback speed of the transient: higher plays the sample faster (higher, shorter); for Snap it makes the pitch kick shorter.","filter_freq":"Cutoff of the multimode filter, which acts only on the noise (the tone oscillator and transient bypass it). Use it to darken or thin out the snare wires.","filter_reso":"Resonance of the noise filter: emphasises noise around Cutoff so it rings or whistles. Jumps to a very sharp peak near the top; ignored with Cutoff fully open.","filter_type":"Response of the noise filter: lowpass darkens, highpass thins, bandpass/peak/notch focus or carve a band of the noise. Off passes the noise unfiltered.","filter_drive":"Gain into the noise filter's soft clipper: low settings attenuate, high settings saturate the noise before filtering for a dirtier, denser wire sound.","lfo_rate":"Speed of the voice's LFO when LFO Sync is Off (with a sync division chosen, the tempo sets the speed instead).","lfo_sync":"Locks the LFO to the tempo at the chosen note length; Off uses LFO Rate.","lfo_amount":"How far the LFO sweeps the LFO Dest parameter either side of its knob setting.","lfo_wave":"Shape of the LFO's movement (smooth, ramps, square, random steps, exponential ramps).","lfo_retrigger":"When on, every snare hit restarts the LFO at LFO Phase, so each hit gets the same modulation; off lets it run freely.","lfo_offset":"Point in the LFO cycle where it restarts on each hit (only matters with LFO Retrg on).","lfo_target":"Which parameter the LFO modulates.","volume":"Overall level of the snare voice, applied together with the amp envelope before Drive, so lowering it also drives the shaper less.","pan":"Stereo position of the snare (equal-power), fixed at the moment each hit starts.","decimation":"Sample-rate reduction of the whole voice, for lo-fi grit and aliasing; fully up is clean, turning it down holds each sample longer.","drive":"Waveshaping distortion on the whole voice after the amp envelope: adds bite and loudness at moderate settings, heavy squashed fuzz near the top."}},"cymbal":{"algorithm":"Two modulator oscillators are summed and frequency-modulate a single carrier oscillator; because the three pitches are unrelated, FM spreads the sound into dense, inharmonic metallic sidebands (or, with a Noise carrier, pitched sample-and-hold hiss). That signal goes through a resonant multimode filter, a transient (click sample or pitch snap) is mixed in, then the amp envelope (attack/decay/slope, optional repeats) and volume shape it, and a final waveshaper adds drive. Per-voice LFO, velocity modulation, sample-rate reduction and pan follow in the mixer.","params":{"osc_coarse":"Pitch of the carrier, the oscillator you actually hear. With a Noise carrier it sets the sample-and-hold clock instead, so higher values give brighter, finer hiss.","osc_fine":"Detunes the carrier by up to about half a semitone either way. Small shifts move every FM sideband, so this subtly changes the clang's inharmonic beating.","osc_wave":"Carrier waveform. Sine gives the purest FM bell/metal tones; Triangle, Saw, Square and PWM add harmonics that the modulators smear further; Noise ignores the modulators entirely and gives pitched, sample-and-hold hiss.","osc_pwm":"Pulse width for any oscillator set to PWM, shared by the carrier and both modulators. It is built from two offset saws, so near zero the pulse thins out and goes quiet; at maximum it is a square.","amp_attack":"Fade-in time of the amp envelope; Slope bends its curve. When Repeat is on there is no fade-in: this time becomes the length of each repeated short hit. At maximum the envelope never opens.","amp_decay":"Length of the cymbal's ring-out. The underlying ramp runs this long; with a negative Slope most of the audible tail is gone well before it ends. Maximum holds forever.","amp_repeat":"Re-strikes the voice: a number of short hits (each lasting the Attack time) before the final Decay, like a flam or a sizzle roll. Attack fade-in is skipped while this is on.","amp_slope":"Curve of the amp envelope. Negative: sharp hit, fast drop, long faint tail. Positive: holds near full level then cuts off, like a gated crash. The attack bends the opposite way.","velo_dest":"Which parameter note velocity pushes around, for example Mod Gain for harder hits that are more clangy, or Filter Freq for brighter hard hits.","velo_amount":"How far velocity moves the Velo Dest parameter, up or down from its knob setting: full velocity pushes it up by this much of its range, the softest notes pull it down by the same.","velo_volume":"When On, softer notes play quieter (velocity scales the output level along with the amp envelope). Off plays every hit at full level.","mod1_freq":"Frequency of modulator 1, which wobbles the carrier's phase (FM). Its spacing from the carrier sets where the sidebands land: simple ratios sound bell-like, odd ratios clangy and metallic. Key-tracked like the carrier.","mod2_freq":"Frequency of modulator 2. Its output is summed with modulator 1 before hitting the carrier, so two unrelated frequencies multiply the sidebands into the dense, inharmonic spectrum of a cymbal.","mod1_gain":"FM depth from modulator 1. Low settings add a few sidebands (bell, gong); high settings scatter energy across the spectrum toward noisy crash/trash.","mod2_gain":"FM depth from modulator 2, added to modulator 1's. When both are up the combined signal can saturate, which roughens the tone further.","mod1_wave":"Waveform of modulator 1. Sine gives clean sidebands; harmonic-rich shapes spread more of them; Noise makes the carrier's phase jitter randomly for a hissy, washy shimmer.","mod2_wave":"Waveform of modulator 2, same choices as modulator 1. Noise here plus a tonal modulator 1 is a classic way to get a ride's ping inside a noise wash.","trans_wave":"The attack transient. Snap is a fast downward pitch blip on the carrier; Offset starts the carrier mid-cycle for a click; the rest are short samples mixed in after the filter, before the amp envelope.","trans_volume":"Strength of the transient: the level of the sample, the depth of the Snap pitch blip, or how far into the cycle Offset starts the carrier.","trans_freq":"Playback speed of the transient sample; for Snap, how fast the pitch blip falls (higher is shorter and tighter).","filter_freq":"Cutoff of the voice filter, which shapes the FM/noise mix after the oscillators. With the default Highpass it thins the body away so only the sizzle remains.","filter_reso":"Resonance: emphasises frequencies around the cutoff, giving a whistling, ringing band on top of the cymbal. Near the top it jumps to a sharp peak.","filter_type":"Filter response: Highpass for thin, sizzling cymbals; Bandpass/Peak to focus the clang; Lowpass for darker gongs; Off bypasses it.","filter_drive":"Input gain into the filter's soft saturator. Higher values thicken and compress the cymbal before filtering; low values keep it clean but quieter.","lfo_rate":"Speed of the voice's LFO when LFO Sync is Off; slow rates for evolving shimmer, audio-ish rates for rough tremolo or extra FM-like grit.","lfo_sync":"Locks the LFO to the tempo in note lengths; when not Off, LFO Rate is ignored.","lfo_amount":"How far the LFO moves its destination, up and down around the knob setting.","lfo_wave":"LFO shape. Random gives a stepped, ever-changing variation, nice on Mod Freq or Filter Freq for a cymbal that never sounds the same twice.","lfo_retrigger":"When On, each cymbal hit restarts the LFO at the LFO Phase point, so every hit gets the same movement.","lfo_offset":"Where in its cycle the LFO restarts when retriggered by a hit.","lfo_target":"Which parameter the LFO modulates, for example Mod1 Freq for a shifting clang or Filter Freq for a swirling sweep.","volume":"Output level of the voice, applied together with the amp envelope before the final drive.","pan":"Stereo position (equal-power).","decimation":"Sample-rate reduction of the voice's output: lower settings hold samples longer for gritty, aliased, lo-fi metallic sizzle.","drive":"Waveshaping distortion at the very end of the voice. Raises quiet parts toward the loud ones, making the tail sustain louder and the tone harsher."}},"hihat":{"algorithm":"A carrier oscillator is phase-modulated (FM) by the sum of two modulator oscillators; tuning the modulators to non-harmonic ratios of the carrier, and turning their depth up, turns the tone into a dense cluster of inharmonic sidebands — the metallic clang of a hat (a Noise modulator adds sizzle). That FM tone goes through a multimode filter (high-pass by default, stripping the body), a short transient click is added, then the amp envelope (attack, closed-hat decay, slope curve), volume and velocity shape it before a Drive waveshaper, a sample-rate decimator and the pan.","params":{"osc_coarse":"Pitch of the carrier, the oscillator you actually hear. Its frequency against the two modulators' frequencies decides whether the hat rings tuned or clangs metallic; the played note transposes it (Key Track).","osc_fine":"Detunes the carrier by up to about half a semitone. Small shifts move the carrier off an exact ratio with the modulators, which changes how the metallic sidebands beat against each other.","osc_wave":"Carrier waveform. Sine gives the cleanest FM clang; triangle, saw, square and PWM add harmonics and react more strongly to FM; Noise makes pitched sample-and-hold noise that ignores the modulators.","osc_pwm":"Pulse width for any of the three oscillators set to the PWM wave (carrier or modulators). Near zero the pulse vanishes and goes silent; at the top it becomes a square.","amp_attack":"Fade-in time of the amplitude envelope. Hats usually want it at minimum; longer values soften the stick hit and can swallow the transient click, which passes through this envelope too.","amp_decay":"Length of the closed-hat decay, from full level to silence. Short is a tight tick, long rings out like a half-open hat; the end of a long linear ramp tails off audibly.","amp_slope":"Curve of the decay without changing its length. Negative drops fast then trails (snappy, natural hat); around centre it fades linearly; positive holds the level and cuts off late (gated).","velo_dest":"Parameter that note velocity pushes. Velocity moves it up for hard hits and down for soft ones, around the knob's set value.","velo_amount":"How far velocity moves the Velo Dest parameter, as a share of that parameter's full range; mid velocity leaves it unchanged, hard hits push up, soft hits pull down.","velo_volume":"When on, velocity also scales the hat's output level, so soft notes are quieter. Off makes every hit equally loud.","mod1_freq":"Frequency of modulator 1, which wobbles the carrier's phase. Non-integer ratios to the carrier spread sidebands into an inharmonic, metallic cluster; simple ratios sound tuned and bell-like.","mod2_freq":"Frequency of modulator 2, summed with modulator 1 before hitting the carrier. A second unrelated ratio multiplies the sidebands into the dense, noisy shimmer of a cymbal-like hat.","mod1_gain":"Depth of modulator 1 on the carrier. At zero the carrier is a plain tone; raising it adds more and wider sidebands, from bell to clang to near-noise.","mod2_gain":"Depth of modulator 2 on the carrier. Combined with modulator 1 it sets how dense and bright the metallic spectrum gets; high values of both saturate the summed modulation and get harsher.","mod1_wave":"Waveform of modulator 1. Sine gives the cleanest sidebands, saw/square/PWM add many more, and Noise makes it a sample-and-hold noise source at its frequency, turning the clang into hiss.","mod2_wave":"Waveform of modulator 2. Same choices as modulator 1; Noise here is the classic way to add sizzle while modulator 1 supplies the metallic tone.","trans_wave":"Attack transient. Snap gives the carrier a sharp upward pitch blip at the hit, Offset shifts the carrier's start phase for a click; the rest are short click samples added after the filter.","trans_volume":"Level of the transient: snap blip depth, start-phase offset, or click sample loudness. It rides the amp envelope and Drive but is not filtered, so it cuts through a dark filter.","trans_freq":"Playback rate of the transient sample (higher is shorter and brighter); for Snap it is how fast the pitch blip falls back. Unused with Offset.","filter_freq":"Cutoff of the multimode filter on the FM tone. With the default high-pass it strips the low body so only the bright metallic top stays — the hat's main brightness control.","filter_reso":"Resonance of the filter. Higher values put a ringing peak at the cutoff, adding a whistling, tuned edge to the hat; near the top it rings strongly.","filter_type":"Filter response. High-pass is the hat default (removes body), band-pass isolates a metallic band, low-pass darkens it, notch/peak carve or boost around the cutoff; Off bypasses it.","filter_drive":"Input gain into the filter's soft clipper. Low values sit clean and a bit quieter; higher values get louder and saturate the FM tone before filtering, adding grit.","lfo_rate":"Speed of the hat's LFO when LFO Sync is Off; with sync on the tempo division sets the rate instead.","lfo_sync":"Locks the LFO to the tempo at the chosen note division; Off uses the free LFO Rate.","lfo_amount":"How far the LFO swings its destination, up and down around the knob's set value, as a share of that parameter's full range.","lfo_wave":"LFO shape: smooth sine/triangle, ramps, square, random steps, or exponential ramps.","lfo_retrigger":"When on, each hat hit restarts the LFO at LFO Phase, so every hit gets the same modulation; off lets it run freely across hits.","lfo_offset":"Starting point in the LFO cycle used when Retrigger restarts it, setting where each hit's modulation begins.","lfo_target":"Parameter the LFO modulates. Cutoff, modulator frequencies or decay are typical for movement across a hat pattern.","volume":"Output level of the hat, applied with the amp envelope before the Drive waveshaper, so it also sets how hard Drive is hit.","pan":"Stereo position, equal-power. It is read at each hit, so modulating it places successive hits differently.","decimation":"Sample-and-hold rate reduction after the voice. Full rate is clean; lowering it folds aliasing into the hat for lo-fi crunch, and at the bottom the output freezes into silence.","drive":"Waveshaper on the final hat signal, after volume and envelope. Low is nearly clean, the middle fattens and compresses, high squashes it toward a hard, loud, buzzy clip."}}}`), Aa = {
  voices: Pa
}, pi = Aa.voices, ki = {
  [Be.voice]: "Which drum voice this instrument plays. Each voice keeps its own settings, so you can switch back and forth without losing a sound.",
  [Be.keyTrack]: "On: the played note transposes the voice around C4, so a piano roll can play it melodically. Off: every note plays the voice at its set pitch.",
  [Be.gain]: "Output level after the voice, in dB. A mixing control: presets do not change it.",
  [Be.tempo]: "Tempo for tempo-synced LFO rates (LFO Sync). Hosts usually set this to the transport tempo."
};
function Ta(e) {
  var i, n;
  if (e.kind === "algorithm") {
    const o = ft[e.voice];
    return o ? { title: o.name, text: ((i = pi[o.id]) == null ? void 0 : i.algorithm) ?? "" } : null;
  }
  if (e.id in ki) return { title: e.name, text: ki[e.id] };
  const t = Yt.get(e.id), s = ft[Math.floor(e.id / 1e3) - 1];
  return !t || !s ? null : { title: e.name, text: ((n = pi[s.id]) == null ? void 0 : n.params[t.symbol]) ?? "" };
}
const Ca = {
  class: "info",
  "aria-live": "polite"
}, Da = {
  key: 1,
  class: "hint"
}, Wa = /* @__PURE__ */ Rs({
  __name: "InfoBox",
  props: {
    placeholder: {}
  },
  setup(e) {
    const t = it(Zt), s = oe(() => t.hover.value ? Ta(t.hover.value) : null);
    return (i, n) => (q(), I("div", Ca, [
      s.value ? (q(), I(se, { key: 0 }, [
        T("b", null, re(s.value.title), 1),
        Qn(" " + re(s.value.text), 1)
      ], 64)) : (q(), I("span", Da, re(e.placeholder), 1))
    ]));
  }
}), qa = 200, Ea = 10;
function Va(e, t, s) {
  if (e.button !== 0) return;
  e.preventDefault();
  const i = e.currentTarget;
  try {
    i == null || i.setPointerCapture(e.pointerId);
  } catch {
  }
  let n = e.clientY, o = 0;
  const a = (l) => {
    if (l.pointerId !== e.pointerId) return;
    const H = n - l.clientY;
    n = l.clientY, o += (l.shiftKey ? H / Ea : H) / qa, t(o);
  }, r = (l) => {
    if (!(l instanceof PointerEvent && l.pointerId !== e.pointerId)) {
      window.removeEventListener("pointermove", a, !0), window.removeEventListener("pointerup", r, !0), window.removeEventListener("pointercancel", r, !0), window.removeEventListener("blur", r);
      try {
        i != null && i.hasPointerCapture(e.pointerId) && i.releasePointerCapture(e.pointerId);
      } catch {
      }
      s == null || s();
    }
  };
  window.addEventListener("pointermove", a, !0), window.addEventListener("pointerup", r, !0), window.addEventListener("pointercancel", r, !0), window.addEventListener("blur", r);
}
const Bt = -135, Xs = 135;
function Bs(e, t, s, i) {
  const n = (i - 90) * Math.PI / 180;
  return [e + s * Math.cos(n), t + s * Math.sin(n)];
}
function Bi(e, t, s, i, n) {
  n < i && ([i, n] = [n, i]), n - i < 0.5 && (n = i + 0.5);
  const [o, a] = Bs(e, t, s, i), [r, l] = Bs(e, t, s, n);
  return `M${o.toFixed(2)} ${a.toFixed(2)}A${s} ${s} 0 ${n - i > 180 ? 1 : 0} 1 ${r.toFixed(2)} ${l.toFixed(2)}`;
}
const Na = { class: "visual" }, Ia = ["width", "height", "viewBox", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"], $a = ["stroke-width", "d"], Ka = ["stroke-width", "d"], ja = ["cx", "cy", "r"], Ua = ["x1", "y1", "x2", "y2"], Ga = { class: "kname" }, Ja = ["aria-label", "onKeydown"], gi = /* @__PURE__ */ Rs({
  __name: "Knob",
  props: {
    id: {},
    name: {},
    size: {}
  },
  setup(e) {
    const t = e, s = it(Zt), i = oe(() => Yt.get(t.id)), n = oe(() => t.name ?? i.value.name), o = oe(() => s.values[t.id]), a = (F) => (F - i.value.min) / (i.value.max - i.value.min), r = (F) => i.value.min + (i.value.max - i.value.min) * Math.min(1, Math.max(0, F)), l = oe(() => t.size === "big" ? 46 : t.size === "small" ? 26 : 32), H = oe(() => l.value + 8), c = oe(() => t.size === "big" ? 4 : 3), z = oe(() => Bt + Math.min(1, Math.max(0, a(o.value))) * (Xs - Bt)), u = oe(() => {
      const F = H.value / 2, D = l.value / 2, te = c.value, Ie = i.value.min < 0 && i.value.max > 0 ? Bt + a(0) * (Xs - Bt) : Bt, [at, ht] = Bs(F, F, D * 0.55, z.value), [pt, _t] = Bs(F, F, D - te, z.value);
      return { c: F, r: D, w: te, track: Bi(F, F, D, Bt, Xs), value: Bi(F, F, D, Ie, z.value), ptr: { x1: at, y1: ht, x2: pt, y2: _t } };
    }), k = () => ({ kind: "param", id: t.id, name: n.value }), _ = /* @__PURE__ */ et(!1);
    function R(F) {
      if (F.button !== 0) return;
      if (F.altKey) {
        s.set(t.id, i.value.default);
        return;
      }
      const D = a(o.value);
      _.value = !0, s.beginGesture();
      const te = F.currentTarget;
      Va(F, (Se) => s.set(t.id, r(D + Se)), () => {
        var Se;
        _.value = !1, (Se = te.closest(".knob")) != null && Se.matches(":hover") || s.setHover(k(), !0), s.endGesture();
      });
    }
    function Z(F) {
      const D = F.key === "PageUp" || F.key === "PageDown", te = F.key === "ArrowUp" || F.key === "ArrowRight" || F.key === "PageUp" ? 1 : F.key === "ArrowDown" || F.key === "ArrowLeft" || F.key === "PageDown" ? -1 : 0;
      if (te) s.set(t.id, o.value + te * (D ? 10 : 1));
      else if (F.key === "Home") s.set(t.id, i.value.min);
      else if (F.key === "End") s.set(t.id, i.value.max);
      else if (F.key === "Delete" || F.key === "Backspace") s.set(t.id, i.value.default);
      else if (F.key === "Enter") L();
      else return;
      F.preventDefault();
    }
    const N = /* @__PURE__ */ et(!1), C = /* @__PURE__ */ et(""), V = /* @__PURE__ */ et();
    async function L() {
      var F, D;
      C.value = Gs(i.value, o.value), N.value = !0, await Gi(), (F = V.value) == null || F.focus(), (D = V.value) == null || D.select();
    }
    function ee() {
      if (!N.value) return;
      N.value = !1;
      const F = ba(i.value, C.value, o.value);
      Number.isFinite(F) && s.set(t.id, F);
    }
    return (F, D) => (q(), I("div", {
      class: Gt(["ctl knob", { big: e.size === "big", dragging: _.value }]),
      onPointerenter: D[2] || (D[2] = (te) => M(s).setHover(k())),
      onPointerleave: D[3] || (D[3] = (te) => !_.value && M(s).setHover(k(), !0)),
      onFocusin: D[4] || (D[4] = (te) => M(s).setHover(k()))
    }, [
      T("div", Na, [
        (q(), I("svg", {
          class: "dial",
          width: H.value,
          height: H.value,
          viewBox: `0 0 ${H.value} ${H.value}`,
          tabindex: "0",
          role: "slider",
          "aria-label": n.value,
          "aria-valuemin": i.value.min,
          "aria-valuemax": i.value.max,
          "aria-valuenow": o.value,
          "aria-valuetext": M(Gs)(i.value, o.value),
          onPointerdown: R,
          onDblclick: L,
          onKeydown: Z
        }, [
          T("path", {
            class: "trk",
            "stroke-width": u.value.w,
            d: u.value.track
          }, null, 8, $a),
          T("path", {
            class: "val",
            "stroke-width": u.value.w,
            d: u.value.value
          }, null, 8, Ka),
          T("circle", {
            class: "cap",
            cx: u.value.c,
            cy: u.value.c,
            r: u.value.r - u.value.w - 2
          }, null, 8, ja),
          T("line", {
            class: "ptr",
            x1: u.value.ptr.x1,
            y1: u.value.ptr.y1,
            x2: u.value.ptr.x2,
            y2: u.value.ptr.y2
          }, null, 8, Ua)
        ], 40, Ia))
      ]),
      T("div", Ga, re(n.value), 1),
      N.value ? S0((q(), I("input", {
        key: 0,
        ref_key: "input",
        ref: V,
        "onUpdate:modelValue": D[0] || (D[0] = (te) => C.value = te),
        class: "kval kedit",
        "aria-label": `${n.value} value`,
        onKeydown: [
          zi(Hi(ee, ["prevent"]), ["enter"]),
          D[1] || (D[1] = zi(Hi((te) => N.value = !1, ["prevent"]), ["escape"]))
        ],
        onBlur: ee
      }, null, 40, Ja)), [
        [da, C.value]
      ]) : (q(), I("div", {
        key: 1,
        class: "kval",
        onDblclick: L
      }, re(M(Gs)(i.value, o.value)), 33))
    ], 34));
  }
}), P = (e, t, s = !1) => ({ symbol: e, label: t, wide: s }), Xa = [
  {
    title: "Source",
    sections: [
      { key: "osc", title: "Oscillator", controls: [P("osc_wave", "Wave"), P("osc_coarse", "Coarse"), P("osc_fine", "Fine"), P("osc_pwm", "PWM")] },
      { key: "noise", title: "Noise", controls: [P("noise_freq", "Freq"), P("noise_mix", "Mix")] },
      {
        key: "modosc",
        title: "Mod Oscillators",
        breaks: ["mod2_wave"],
        controls: [
          P("mod1_wave", "1 Wave"),
          P("mod1_freq", "1 Freq"),
          P("mod1_gain", "1 Gain"),
          P("mod2_wave", "2 Wave"),
          P("mod2_freq", "2 Freq"),
          P("mod2_gain", "2 Gain")
        ]
      },
      { key: "pitch", title: "Pitch Env", controls: [P("pitch_amount", "Amount"), P("pitch_decay", "Decay"), P("pitch_slope", "Slope")] },
      { key: "fm", title: "FM", controls: [P("fm_mode", "Mode"), P("fm_wave", "Wave"), P("fm_amount", "Amount"), P("fm_freq", "Freq")] },
      { key: "click", title: "Click", controls: [P("trans_wave", "Wave"), P("trans_volume", "Level"), P("trans_freq", "Speed")] }
    ]
  },
  {
    title: "Shape",
    sections: [
      { key: "aeg", title: "Amp Env", controls: [P("amp_attack", "Attack"), P("amp_decay", "Decay"), P("amp_repeat", "Repeat"), P("amp_slope", "Slope")] },
      { key: "filter", title: "Filter", controls: [P("filter_type", "Type"), P("filter_freq", "Cutoff"), P("filter_reso", "Reso"), P("filter_drive", "Drive")] },
      { key: "mix", title: "Output", controls: [P("drive", "Drive"), P("decimation", "Decimate"), P("pan", "Pan"), P("volume", "Volume")] }
    ]
  },
  {
    title: "Modulation",
    sections: [
      {
        key: "lfo",
        title: "LFO",
        controls: [
          P("lfo_wave", "Wave"),
          P("lfo_sync", "Sync"),
          P("lfo_rate", "Rate"),
          P("lfo_amount", "Amount"),
          P("lfo_target", "Destination", !0),
          P("lfo_retrigger", "Retrig"),
          P("lfo_offset", "Phase")
        ]
      },
      { key: "velocity", title: "Velocity", controls: [P("velo_volume", "→ Volume"), P("velo_dest", "Destination", !0), P("velo_amount", "Amount")] }
    ]
  }
];
function An(e) {
  return e.wide ? 128 : e.param.kind === "enum" ? 80 : 58;
}
function Ya(e) {
  const t = new Map(e.params.map((n) => [n.symbol, n])), s = /* @__PURE__ */ new Set(), i = Xa.map((n) => ({
    title: n.title,
    sections: n.sections.map((o) => {
      var r;
      const a = [];
      for (const l of o.controls) {
        const H = t.get(l.symbol);
        H && (s.add(l.symbol), a.push({ param: H, label: l.label, wide: !!l.wide, breakBefore: !!((r = o.breaks) != null && r.includes(l.symbol)) }));
      }
      return { key: o.key, title: o.title, controls: a, units: 0 };
    })
  }));
  for (const n of e.params) {
    if (s.has(n.symbol)) continue;
    const o = i.flatMap((r) => r.sections);
    (o.find((r) => r.key === n.section && r.controls.length) ?? o.find((r) => r.key === "mix")).controls.push({ param: n, label: n.name, wide: !1, breakBefore: !1 });
  }
  for (const n of i) {
    n.sections = n.sections.filter((o) => o.controls.length);
    for (const o of n.sections) o.units = o.controls.reduce((a, r) => a + An(r) + 6, -6);
  }
  return i;
}
const Za = /* @__PURE__ */ JSON.parse('[{"voice":0,"name":"808 Long Boom","category":"808","tags":["long","boomy","clean"],"values":{"1000":-31,"1002":0,"1005":58,"1006":55,"1007":22,"1008":30,"1009":40}},{"voice":0,"name":"808 Short Thump","category":"808","tags":["short","punchy","clean"],"values":{"1000":-29,"1005":30,"1006":46,"1007":18,"1009":45,"1017":2,"1018":40,"1019":90}},{"voice":0,"name":"909 Hard","category":"909","tags":["punchy","bright","dirty"],"values":{"1000":-26,"1002":1,"1005":30,"1007":20,"1009":85,"1017":3,"1018":110,"1019":60,"1023":50,"1034":100}},{"voice":0,"name":"909 Punch","category":"909","tags":["punchy","short"],"values":{"1000":-27,"1002":1,"1005":26,"1006":40,"1007":16,"1008":20,"1009":75,"1017":2,"1018":90,"1019":70,"1034":85}},{"voice":0,"name":"Acoustic Felt","category":"Acoustic","tags":["short","soft","dark"],"values":{"1000":-24,"1005":20,"1006":35,"1007":12,"1009":25,"1017":5,"1018":80,"1019":100,"1020":70,"1021":10}},{"voice":0,"name":"Acoustic Room","category":"Acoustic","tags":["long","soft"],"values":{"1000":-25,"1005":38,"1007":14,"1009":30,"1013":15,"1015":4,"1016":1,"1017":10,"1018":70,"1019":90,"1020":95}},{"voice":0,"name":"Crunch","category":"Lo-Fi","tags":["lo-fi","dirty","short"],"values":{"1000":-27,"1005":25,"1007":16,"1009":60,"1033":75,"1034":90}},{"voice":0,"name":"Driven 808","category":"Distorted","tags":["long","dirty","boomy"],"values":{"1000":-31,"1005":55,"1006":55,"1007":22,"1009":40,"1020":90,"1023":70,"1031":110,"1034":120}},{"voice":0,"name":"Dusty","category":"Lo-Fi","tags":["lo-fi","dark","soft"],"values":{"1000":-28,"1005":30,"1007":15,"1009":35,"1020":60,"1033":95}},{"voice":0,"name":"FM Metal Kick","category":"FM","tags":["metallic","bright"],"values":{"1000":-26,"1005":25,"1007":15,"1009":55,"1013":80,"1014":7,"1015":3}},{"voice":0,"name":"FM Thump","category":"FM","tags":["punchy","pitched"],"values":{"1000":-27,"1005":28,"1007":18,"1009":50,"1013":45,"1014":-10}},{"voice":0,"name":"Gabber","category":"Distorted","tags":["dirty","punchy"],"values":{"1000":-24,"1002":3,"1005":35,"1007":22,"1009":90,"1020":75,"1023":110,"1031":105,"1034":127}},{"voice":0,"name":"Kick Herm 01 Key Locked","category":"909","tags":["punchy","short","clean"],"values":{"1000":-27,"1002":0,"1004":0,"1005":24,"1006":25,"1007":16,"1008":25,"1009":60,"1017":2,"1018":55,"1019":70,"1034":0}},{"voice":0,"name":"Kick Herm 02 FM Hard","category":"FM","tags":["punchy","short","bright"],"values":{"1000":-27,"1002":0,"1004":0,"1005":17,"1006":30,"1007":11,"1008":25,"1009":65,"1013":95,"1014":10,"1017":2,"1018":60,"1019":75,"1034":0}},{"voice":0,"name":"Kick Herm 03 Click Forward","category":"909","tags":["short","punchy","clean"],"values":{"1000":-28,"1002":0,"1004":0,"1005":14,"1006":20,"1007":10,"1008":25,"1009":70,"1017":0,"1018":90,"1019":85,"1034":0}},{"voice":0,"name":"Kick Herm 04 Sub Drop","category":"Sub","tags":["boomy","long","clean"],"values":{"1000":-31,"1002":0,"1004":0,"1005":60,"1006":60,"1007":38,"1008":20,"1009":100,"1017":2,"1018":35,"1019":60,"1034":0}},{"voice":0,"name":"Kick Herm 05 Light Drive","category":"Distorted","tags":["soft","dirty"],"values":{"1000":-27,"1002":0,"1004":0,"1005":26,"1006":25,"1007":16,"1008":25,"1009":60,"1017":2,"1018":55,"1019":70,"1020":90,"1023":40,"1034":30}},{"voice":0,"name":"Laser Zap","category":"FX","tags":["pitched","bright"],"values":{"1000":-12,"1005":40,"1007":45,"1008":60,"1009":127}},{"voice":0,"name":"Maquina Kick 01 Punch","category":"909","tags":["punchy","clean"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":20,"1008":25,"1009":60,"1017":2,"1018":50}},{"voice":0,"name":"Maquina Kick 02 Rumble","category":"Sub","tags":["long","boomy"],"values":{"1000":-32,"1002":0,"1004":0,"1005":66,"1006":60,"1007":30,"1008":20,"1009":30,"1017":2,"1018":30}},{"voice":0,"name":"Maquina Kick 03 Driven","category":"Distorted","tags":["dirty","punchy"],"values":{"1000":-24,"1002":3,"1004":0,"1005":30,"1006":20,"1007":20,"1009":90,"1020":75,"1023":110,"1031":105,"1034":70}},{"voice":0,"name":"Recipe 808 Boom","category":"808","tags":["long","boomy","clean"],"values":{"1000":-30,"1002":0,"1004":0,"1005":58,"1006":25,"1007":25,"1008":25,"1009":35,"1017":2,"1018":25}},{"voice":0,"name":"Recipe FM Attack","category":"FM","tags":["punchy","bright"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":25,"1008":25,"1009":45,"1013":45,"1014":10,"1015":0,"1016":0}},{"voice":0,"name":"Recipe Kick","category":"909","tags":["punchy","clean"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":25,"1008":25,"1009":45,"1017":2,"1018":55}},{"voice":0,"name":"Recipe Peak Click","category":"909","tags":["punchy","bright"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":25,"1008":25,"1009":45,"1017":2,"1018":80,"1020":100,"1021":70,"1022":5}},{"voice":0,"name":"Recipe Soft Kick","category":"Acoustic","tags":["soft"],"values":{"1000":-27,"1002":0,"1004":7,"1005":28,"1006":25,"1007":22,"1008":25,"1009":30}},{"voice":0,"name":"SOS 808","category":"808","tags":["long","boomy"],"values":{"1000":-31,"1002":0,"1004":0,"1005":65,"1006":20,"1007":70,"1008":40,"1009":3,"1010":10,"1011":10,"1012":1,"1017":2,"1018":20}},{"voice":0,"name":"SOS 909","category":"909","tags":["punchy"],"values":{"1000":-28,"1002":0,"1004":0,"1005":30,"1006":30,"1007":35,"1008":30,"1009":50,"1010":10,"1011":40,"1012":1,"1017":2,"1018":70}},{"voice":0,"name":"Sub Drop","category":"Sub","tags":["long","boomy","clean"],"values":{"1000":-35,"1005":66,"1006":65,"1007":35,"1009":20}},{"voice":0,"name":"Sub Pulse","category":"Sub","tags":["short","boomy"],"values":{"1000":-32,"1005":40,"1007":15,"1009":30,"1020":60}},{"voice":0,"name":"Wobble","category":"FX","tags":["modulated","long"],"values":{"1000":-29,"1005":55,"1006":55,"1024":90,"1026":40,"1027":0,"1028":1,"1030":1}},{"voice":1,"name":"808 Tom High","category":"808","tags":["pitched","clean","short"],"values":{"2000":-10,"2005":30,"2007":20,"2009":35}},{"voice":1,"name":"808 Tom Low","category":"808","tags":["long","boomy","clean"],"values":{"2000":-22,"2005":40,"2007":25,"2009":35}},{"voice":1,"name":"808 Tom Mid","category":"808","tags":["pitched","clean"],"values":{"2000":-16,"2005":35,"2007":22,"2009":35}},{"voice":1,"name":"909 Tom","category":"909","tags":["punchy"],"values":{"2000":-15,"2002":1,"2005":30,"2007":18,"2009":60,"2013":15,"2015":4,"2016":1,"2017":2,"2018":60,"2019":60}},{"voice":1,"name":"Bongo","category":"Perc","tags":["short","bright"],"values":{"2000":0,"2005":12,"2007":6,"2009":25,"2017":3,"2018":60}},{"voice":1,"name":"Conga","category":"Perc","tags":["short","pitched"],"values":{"2000":-7,"2005":18,"2007":8,"2009":30,"2017":0,"2018":70}},{"voice":1,"name":"Cowbell","category":"Perc","tags":["metallic","pitched"],"values":{"2000":5,"2002":3,"2005":22,"2013":64,"2014":13,"2015":3,"2016":1,"2020":95,"2021":40,"2022":2}},{"voice":1,"name":"Floor Tom","category":"Acoustic","tags":["long","dark"],"values":{"2000":-20,"2002":1,"2005":42,"2007":30,"2009":20,"2013":12,"2015":4,"2016":1,"2017":12,"2018":90,"2019":100,"2020":85}},{"voice":1,"name":"FM Bell Tom","category":"FM","tags":["metallic","pitched","long"],"values":{"2000":-5,"2005":45,"2006":55,"2013":60,"2014":7}},{"voice":1,"name":"Maquina Tom 01 Low","category":"808","tags":["long","boomy","dark"],"values":{"2000":-22,"2005":40,"2006":30,"2007":25,"2009":35}},{"voice":1,"name":"Rack Tom","category":"Acoustic","tags":["punchy"],"values":{"2000":-13,"2002":1,"2005":32,"2007":22,"2009":25,"2013":10,"2015":4,"2016":1,"2017":12,"2018":80,"2019":80}},{"voice":1,"name":"Recipe 808 Cowbell","category":"Perc","tags":["metallic","pitched"],"values":{"2000":11,"2002":3,"2004":0,"2005":35,"2006":3,"2009":0,"2013":63,"2014":18,"2015":3,"2016":1,"2020":92,"2021":70,"2022":2}},{"voice":1,"name":"Siren Drop","category":"FX","tags":["modulated","long"],"values":{"2000":-8,"2005":50,"2007":60,"2009":127,"2024":100,"2026":30,"2030":2}},{"voice":1,"name":"SOS Claves","category":"Perc","tags":["short","pitched","clean"],"values":{"2000":40,"2002":1,"2004":0,"2005":9,"2006":12,"2009":0,"2020":100,"2021":0,"2022":2}},{"voice":1,"name":"SOS Cowbell","category":"Perc","tags":["metallic","pitched"],"values":{"2000":13,"2001":60,"2002":3,"2004":0,"2005":45,"2006":3,"2009":0,"2013":70,"2014":20,"2015":3,"2016":1,"2020":80,"2021":30,"2022":2}},{"voice":1,"name":"SOS FM Shell","category":"FM","tags":["short","dirty"],"values":{"2000":-5,"2002":5,"2003":32,"2004":0,"2005":22,"2006":15,"2009":0,"2013":55,"2014":-38,"2015":0,"2016":0}},{"voice":1,"name":"Wood Block","category":"Perc","tags":["short","bright","pitched"],"values":{"2000":12,"2002":1,"2005":6,"2017":4,"2018":60}},{"voice":2,"name":"808 Snappy","category":"808","tags":["bright","short"],"values":{"3000":-6,"3002":127,"3003":95,"3007":16,"3019":40,"3021":1}},{"voice":2,"name":"808 Snare","category":"808","tags":["short","clean"],"values":{"3000":-6,"3002":110,"3003":70,"3004":0,"3007":14,"3009":20,"3010":10,"3012":50}},{"voice":2,"name":"909 Fat","category":"909","tags":["long","punchy"],"values":{"3000":-5,"3002":115,"3003":80,"3004":1,"3007":20,"3010":10,"3012":55,"3019":105,"3033":80}},{"voice":2,"name":"909 Snare","category":"909","tags":["punchy","bright"],"values":{"3000":-4,"3002":120,"3003":85,"3004":1,"3007":13,"3010":9,"3012":60,"3016":0,"3017":80,"3033":85}},{"voice":2,"name":"Acoustic Snare","category":"Acoustic","tags":["punchy"],"values":{"3000":-8,"3002":100,"3003":75,"3004":1,"3007":18,"3010":8,"3012":40,"3016":11,"3017":100,"3018":100,"3019":110}},{"voice":2,"name":"Brush","category":"Acoustic","tags":["soft","noisy","dark"],"values":{"3002":80,"3003":120,"3006":8,"3007":20,"3019":85,"3030":110}},{"voice":2,"name":"Clap Tight","category":"Clap","tags":["noisy","short"],"values":{"3002":105,"3003":127,"3006":4,"3007":10,"3008":3,"3016":9,"3017":90,"3019":100,"3020":15,"3021":2}},{"voice":2,"name":"Clap","category":"Clap","tags":["noisy"],"values":{"3002":100,"3003":127,"3006":7,"3007":18,"3008":4,"3016":9,"3017":100,"3019":95,"3020":20,"3021":2}},{"voice":2,"name":"Lo-Fi Snare","category":"Lo-Fi","tags":["lo-fi","dirty"],"values":{"3000":-6,"3003":80,"3007":15,"3010":10,"3012":50,"3032":80,"3033":100}},{"voice":2,"name":"Maquina Snare 01 Dry","category":"909","tags":["short","clean","bright"],"values":{"3000":-4,"3002":120,"3003":90,"3004":1,"3006":0,"3007":10,"3009":20,"3010":8,"3012":40,"3016":0,"3017":70,"3033":60}},{"voice":2,"name":"Maquina Snare 02 Room","category":"Acoustic","tags":["long","soft"],"values":{"3000":-6,"3002":127,"3003":100,"3004":0,"3006":0,"3007":45,"3009":7,"3010":15,"3011":20,"3012":25,"3019":72,"3020":40,"3021":1}},{"voice":2,"name":"Maquina Snare 03 Zap","category":"FX","tags":["pitched","bright","noisy"],"values":{"3000":0,"3003":50,"3004":1,"3006":0,"3007":14,"3010":28,"3012":127}},{"voice":2,"name":"Noise Burst","category":"Noise","tags":["noisy","bright","short"],"values":{"3003":127,"3007":15,"3019":60,"3021":1}},{"voice":2,"name":"Noise Tail","category":"Noise","tags":["noisy","long"],"values":{"3002":110,"3003":127,"3007":30,"3009":40,"3019":100}},{"voice":2,"name":"Recipe Clap","category":"Clap","tags":["noisy"],"values":{"3002":127,"3003":127,"3004":4,"3006":6,"3007":22,"3008":4,"3009":6,"3012":0,"3019":70,"3020":100,"3021":2}},{"voice":2,"name":"Recipe Dry Snare","category":"909","tags":["short","punchy"],"values":{"3000":-7,"3002":127,"3003":100,"3004":0,"3006":0,"3007":24,"3009":40,"3010":15,"3011":20,"3012":25,"3019":72,"3020":40,"3021":1}},{"voice":2,"name":"Recipe Robot Zap","category":"FX","tags":["pitched"],"values":{"3000":0,"3003":0,"3004":0,"3006":0,"3007":30,"3009":20,"3010":30,"3011":20,"3012":110}},{"voice":2,"name":"Recipe Room Snare","category":"Acoustic","tags":["long"],"values":{"3000":-7,"3002":127,"3003":100,"3004":0,"3006":0,"3007":50,"3009":7,"3010":15,"3011":20,"3012":25,"3019":72,"3020":40,"3021":1}},{"voice":2,"name":"Rim Click","category":"Rim","tags":["short","clean"],"values":{"3000":12,"3003":10,"3007":3,"3016":4,"3017":90}},{"voice":2,"name":"Rim Shot","category":"Rim","tags":["short","bright"],"values":{"3000":5,"3003":20,"3004":1,"3007":5,"3010":4,"3012":40,"3016":6,"3017":100,"3019":100,"3020":30,"3021":2}},{"voice":2,"name":"SOS Snare","category":"Acoustic","tags":["punchy","clean"],"values":{"3000":-7,"3001":10,"3002":127,"3003":95,"3004":1,"3006":0,"3007":35,"3009":15,"3010":10,"3011":20,"3012":8,"3013":20,"3014":40,"3019":95,"3020":45,"3021":2}},{"voice":2,"name":"Zap Snare","category":"FX","tags":["pitched","bright"],"values":{"3000":0,"3003":50,"3007":16,"3010":30,"3012":127}},{"voice":3,"name":"Acoustic Crash","category":"Acoustic","tags":["bright","metallic"],"values":{"4000":30,"4002":3,"4005":62,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4017":8,"4018":70,"4020":70}},{"voice":3,"name":"Analog Crash","category":"Analog","tags":["bright","metallic"],"values":{"4000":40,"4002":3,"4005":60,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4020":70}},{"voice":3,"name":"Analog Ride","category":"Analog","tags":["metallic"],"values":{"4000":30,"4002":3,"4005":50,"4007":30,"4011":17,"4012":31,"4013":60,"4014":60,"4015":3,"4016":3,"4020":85}},{"voice":3,"name":"China","category":"Acoustic","tags":["dirty","metallic"],"values":{"4000":40,"4002":3,"4005":50,"4007":30,"4011":47,"4012":23,"4013":110,"4014":90,"4015":3,"4016":3,"4020":95,"4021":40,"4022":5,"4034":110}},{"voice":3,"name":"Gong","category":"Metallic","tags":["dark","long","metallic"],"values":{"4000":-5,"4002":0,"4005":65,"4007":30,"4011":2,"4012":9,"4013":80,"4014":60,"4015":0,"4016":0,"4020":90,"4022":0}},{"voice":3,"name":"Lo-Fi Crash","category":"Lo-Fi","tags":["lo-fi","metallic"],"values":{"4000":40,"4002":3,"4005":55,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4020":70,"4033":70}},{"voice":3,"name":"Maquina Cymbal 01 Ride","category":"Metallic","tags":["metallic","long","dark"],"values":{"4000":30,"4002":3,"4004":0,"4005":55,"4007":8,"4011":17,"4012":31,"4013":60,"4014":60,"4015":3,"4016":3,"4020":110,"4021":80,"4022":2}},{"voice":3,"name":"Recipe Bell","category":"FX","tags":["long","metallic","pitched"],"values":{"4000":20,"4002":0,"4004":0,"4005":70,"4007":10,"4011":27,"4012":41,"4013":70,"4014":40,"4015":0,"4016":0,"4020":95,"4021":60,"4022":2,"4033":90}},{"voice":3,"name":"Recipe Ride","category":"Metallic","tags":["long","metallic","modulated"],"values":{"4000":50,"4002":3,"4004":0,"4005":80,"4007":5,"4011":40,"4012":58,"4013":120,"4014":120,"4015":3,"4016":3,"4020":115,"4021":100,"4022":2,"4024":12,"4026":20,"4027":0,"4030":21,"4031":90}},{"voice":3,"name":"Reverse Swell","category":"FX","tags":["modulated","metallic"],"values":{"4000":40,"4002":3,"4004":90,"4005":40,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4020":60,"4024":70,"4026":30,"4030":21}},{"voice":3,"name":"Ride Bell","category":"Metallic","tags":["metallic","pitched"],"values":{"4000":24,"4002":3,"4005":40,"4007":30,"4011":31,"4012":17,"4013":50,"4014":30,"4015":0,"4016":0,"4020":100,"4021":30,"4022":2}},{"voice":3,"name":"Sizzle Crash","category":"Noise","tags":["bright","noisy","metallic"],"values":{"4000":40,"4002":3,"4005":60,"4007":30,"4011":10,"4012":23,"4013":100,"4014":40,"4015":3,"4016":4,"4020":75}},{"voice":3,"name":"SOS 808 Cymbal","category":"Analog","tags":["long","metallic"],"values":{"4000":12,"4002":3,"4004":0,"4005":85,"4007":8,"4011":19,"4012":6,"4013":110,"4014":110,"4015":3,"4016":3,"4020":110,"4021":30,"4022":2,"4031":95}},{"voice":3,"name":"Splash","category":"Acoustic","tags":["short","bright","metallic"],"values":{"4000":40,"4002":3,"4005":30,"4007":30,"4011":17,"4012":31,"4013":100,"4014":100,"4015":3,"4016":3,"4020":80}},{"voice":4,"name":"Acoustic Hat","category":"Acoustic","tags":["bright"],"values":{"5000":67,"5002":4,"5005":6,"5010":50,"5012":80,"5013":0,"5014":3,"5016":8,"5017":80,"5019":100}},{"voice":4,"name":"Analog Bright","category":"Analog","tags":["bright","short"],"values":{"5000":30,"5002":3,"5005":4,"5010":40,"5011":55,"5014":3,"5015":3,"5019":110,"5020":20}},{"voice":4,"name":"Analog Hat","category":"Analog","tags":["short","metallic"],"values":{"5000":30,"5002":3,"5005":5,"5010":40,"5011":55,"5014":3,"5015":3,"5019":100}},{"voice":4,"name":"Hat Sweep","category":"FX","tags":["modulated"],"values":{"5000":67,"5002":4,"5005":10,"5012":0,"5013":0,"5019":90,"5020":50,"5021":3,"5023":60,"5025":50,"5027":1,"5029":20}},{"voice":4,"name":"Lo-Fi Hat","category":"Lo-Fi","tags":["lo-fi","short"],"values":{"5000":30,"5002":3,"5005":5,"5010":40,"5011":55,"5014":3,"5015":3,"5019":100,"5032":70}},{"voice":4,"name":"Maquina Hat 01 Closed","category":"Metallic","tags":["short","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":6,"5006":4,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":125,"5020":10,"5021":1}},{"voice":4,"name":"Maquina Hat 02 Open","category":"Metallic","tags":["long","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":40,"5006":6,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":115,"5020":10,"5021":1}},{"voice":4,"name":"Metallic Hat","category":"Metallic","tags":["metallic"],"values":{"5000":33,"5002":3,"5005":6,"5010":45,"5011":26,"5014":3,"5015":3,"5019":110,"5020":50,"5021":2}},{"voice":4,"name":"Metallic Tick","category":"Metallic","tags":["short","metallic"],"values":{"5000":38,"5002":3,"5005":2,"5010":50,"5014":3,"5019":105}},{"voice":4,"name":"Noise Hat","category":"Noise","tags":["noisy","bright"],"values":{"5000":67,"5002":4,"5005":4,"5012":0,"5013":0,"5019":105}},{"voice":4,"name":"Pedal Hat","category":"Acoustic","tags":["dark","soft","short"],"values":{"5000":55,"5002":4,"5005":4,"5010":45,"5012":60,"5013":0,"5014":3,"5019":110,"5021":0}},{"voice":4,"name":"Recipe Closed Hat","category":"Metallic","tags":["short","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":8,"5006":5,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":120,"5020":10,"5021":1}},{"voice":4,"name":"Recipe Noise Hat","category":"Noise","tags":["short","noisy"],"values":{"5000":67,"5002":4,"5004":0,"5005":10,"5006":5,"5012":0,"5013":0,"5019":120,"5020":10,"5021":1}},{"voice":4,"name":"Recipe Open Hat","category":"Metallic","tags":["long","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":40,"5006":6,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":120,"5020":10,"5021":1}},{"voice":4,"name":"Shaker","category":"Noise","tags":["soft","noisy"],"values":{"5000":60,"5002":4,"5004":10,"5005":8,"5012":0,"5013":0,"5019":105,"5021":2}},{"voice":4,"name":"SOS 808 Hat","category":"Analog","tags":["short","metallic"],"values":{"5000":12,"5002":3,"5004":0,"5005":10,"5006":5,"5010":19,"5011":6,"5012":110,"5013":110,"5014":3,"5015":3,"5019":118,"5020":15,"5021":1}}]'), e2 = {
  presets: Za
}, Tn = e2.presets;
function vi(e) {
  const t = /* @__PURE__ */ new Map();
  for (const s of Tn) {
    if (s.voice !== e) continue;
    const i = t.get(s.category) ?? [];
    i.push(s), t.set(s.category, i);
  }
  return [...t];
}
function t2(e, t) {
  const s = { ...e, [Be.voice]: t.voice };
  for (const i of ft[t.voice].params) s[i.id] = t.values[i.id] ?? i.default;
  return s;
}
const s2 = { class: "device" }, i2 = { class: "titlebar" }, n2 = { class: "lbl" }, o2 = {
  key: 0,
  selected: ""
}, a2 = ["label"], r2 = ["value", "selected"], l2 = {
  class: "voicedots",
  "aria-hidden": "true"
}, d2 = ["disabled", "title"], c2 = ["disabled", "title"], m2 = { class: "editor lxr" }, H2 = { class: "sec" }, z2 = { class: "voices" }, u2 = ["aria-pressed", "onPointerenter", "onPointerleave", "onClick"], f2 = { class: "engname" }, h2 = ["aria-label"], p2 = { class: "row spread globals" }, k2 = { class: "visual" }, B2 = ["value"], g2 = { class: "sec panel" }, v2 = { class: "rowtitle" }, x2 = { class: "cards" }, y2 = { class: "controls" }, b2 = {
  key: 0,
  class: "divider",
  "aria-hidden": "true"
}, _2 = /* @__PURE__ */ Rs({
  __name: "LxrEditor",
  setup(e) {
    const t = it(Zt), s = oe(() => t.values[Be.voice]), i = oe(() => ft[s.value]), n = oe(() => Ya(i.value)), o = oe(() => vi(s.value)), a = oe(() => Tn.some((c) => c.voice === s.value && c.name === t.presetName.value));
    function r(c) {
      const [z, u] = c.target.value.split(":").map(Number), k = vi(z).flatMap(([, _]) => _)[u];
      k && t.applyValues(t2(t.values, k), k.name);
    }
    function l() {
      const c = Q1(), z = { ...t.values };
      for (const u of i.value.params) z[u.id] = c[u.id];
      t.applyValues(z, "Init");
    }
    function H(c) {
      if (!(c.metaKey || c.ctrlKey) || c.altKey) return;
      const z = c.key.toLowerCase(), u = z === "z" ? c.shiftKey ? "redo" : "undo" : z === "y" && c.ctrlKey && !c.metaKey ? "redo" : null;
      if (!u) return;
      const k = c.target;
      k && (k.tagName === "INPUT" || k.tagName === "TEXTAREA" || k.isContentEditable) || (c.preventDefault(), t.requestHistory(u));
    }
    return (c, z) => (q(), I("div", {
      class: "scroller",
      onKeydown: H
    }, [
      T("div", s2, [
        T("div", i2, [
          z[9] || (z[9] = T("span", {
            class: "onoff",
            "aria-hidden": "true"
          }, null, -1)),
          z[10] || (z[10] = T("h1", null, "LXR Drums", -1)),
          T("span", n2, re(i.value.name) + " · LXR-02 drum voice", 1),
          z[11] || (z[11] = T("span", { class: "sp" }, null, -1)),
          T("select", {
            "aria-label": "Preset",
            onChange: r
          }, [
            a.value ? $s("", !0) : (q(), I("option", o2, re(M(t).presetName.value), 1)),
            (q(!0), I(se, null, Ze(o.value, ([u, k]) => (q(), I("optgroup", {
              key: u,
              label: u
            }, [
              (q(!0), I(se, null, Ze(k, (_) => (q(), I("option", {
                key: _.name,
                value: `${s.value}:${o.value.flatMap(([, R]) => R).indexOf(_)}`,
                selected: a.value && _.name === M(t).presetName.value
              }, re(_.name), 9, r2))), 128))
            ], 8, a2))), 128))
          ], 32),
          T("span", l2, [
            T("i", {
              class: Gt({ on: M(t).activity.value > 0 })
            }, null, 2)
          ]),
          M(t).history.value ? (q(), I(se, { key: 0 }, [
            T("button", {
              class: "pill",
              disabled: !M(t).history.value.canUndo,
              "aria-label": "Undo",
              title: M(t).history.value.undoLabel ? `Undo ${M(t).history.value.undoLabel}` : "Undo",
              onClick: z[0] || (z[0] = (u) => M(t).requestHistory("undo"))
            }, "↶", 8, d2),
            T("button", {
              class: "pill",
              disabled: !M(t).history.value.canRedo,
              "aria-label": "Redo",
              title: M(t).history.value.redoLabel ? `Redo ${M(t).history.value.redoLabel}` : "Redo",
              onClick: z[1] || (z[1] = (u) => M(t).requestHistory("redo"))
            }, "↷", 8, c2)
          ], 64)) : $s("", !0),
          T("button", {
            class: "pill",
            title: "Reset this voice to the Initkit",
            onClick: l
          }, "Init")
        ]),
        T("div", m2, [
          T("section", H2, [
            T("h2", null, [
              z[12] || (z[12] = T("span", null, "Voice", -1)),
              T("span", null, re(s.value + 1) + " / " + re(M(ft).length), 1)
            ]),
            T("div", z2, [
              (q(!0), I(se, null, Ze(M(ft), (u) => (q(), I("button", {
                key: u.id,
                class: "eb",
                "aria-pressed": u.index === s.value,
                onPointerenter: (k) => M(t).setHover({ kind: "algorithm", voice: u.index }),
                onPointerleave: (k) => M(t).setHover({ kind: "algorithm", voice: u.index }, !0),
                onClick: (k) => M(t).set(M(Be).voice, u.index)
              }, re(u.name), 41, u2))), 128))
            ]),
            T("div", f2, [
              T("b", null, re(i.value.name), 1),
              T("span", {
                class: "infoicon",
                tabindex: "0",
                role: "img",
                "aria-label": `How the ${i.value.name} voice works`,
                onPointerenter: z[2] || (z[2] = (u) => M(t).setHover({ kind: "algorithm", voice: s.value })),
                onPointerleave: z[3] || (z[3] = (u) => M(t).setHover({ kind: "algorithm", voice: s.value }, !0)),
                onFocus: z[4] || (z[4] = (u) => M(t).setHover({ kind: "algorithm", voice: s.value })),
                onBlur: z[5] || (z[5] = (u) => M(t).setHover({ kind: "algorithm", voice: s.value }, !0))
              }, "i", 40, h2)
            ]),
            T("div", p2, [
              me(hi, {
                id: M(Be).keyTrack
              }, null, 8, ["id"]),
              me(gi, {
                id: M(Be).gain
              }, null, 8, ["id"]),
              T("div", {
                class: "ctl",
                onPointerenter: z[7] || (z[7] = (u) => M(t).setHover({ kind: "param", id: M(Be).tempo, name: "Tempo" })),
                onPointerleave: z[8] || (z[8] = (u) => M(t).setHover({ kind: "param", id: M(Be).tempo, name: "Tempo" }, !0))
              }, [
                T("div", k2, [
                  T("input", {
                    class: "num",
                    type: "number",
                    min: "20",
                    max: "300",
                    step: "1",
                    value: M(t).values[M(Be).tempo],
                    "aria-label": "Tempo",
                    onChange: z[6] || (z[6] = (u) => M(t).set(M(Be).tempo, Number(u.target.value)))
                  }, null, 40, B2)
                ]),
                z[13] || (z[13] = T("div", { class: "kname" }, "Tempo", -1))
              ], 32)
            ]),
            me(Wa, {
              placeholder: `Hover a control for what it does on the ${i.value.name}, or the i for how the voice works.`
            }, null, 8, ["placeholder"])
          ]),
          T("section", g2, [
            (q(!0), I(se, null, Ze(n.value, (u) => (q(), I("div", {
              key: u.title,
              class: "panelrow"
            }, [
              T("div", v2, re(u.title), 1),
              T("div", x2, [
                (q(!0), I(se, null, Ze(u.sections, (k) => (q(), I("div", {
                  key: k.key,
                  class: "card",
                  style: Ut({ flexGrow: k.units, minWidth: `${k.units + 20}px` })
                }, [
                  T("h3", null, re(k.title), 1),
                  T("div", y2, [
                    (q(!0), I(se, null, Ze(k.controls, (_) => (q(), I(se, {
                      key: _.param.id
                    }, [
                      _.breakBefore ? (q(), I("span", b2)) : $s("", !0),
                      _.param.kind === "int" ? (q(), l1(gi, {
                        key: 1,
                        id: _.param.id,
                        name: _.label
                      }, null, 8, ["id", "name"])) : (q(), l1(hi, {
                        key: 2,
                        id: _.param.id,
                        name: _.label,
                        width: M(An)(_)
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
class xi extends HTMLElement {
  constructor() {
    super();
    Ms(this, "app");
    Ms(this, "store", Qa({
      parameters: (s, i) => this.dispatchEvent(new CustomEvent("parameters-change", {
        detail: { changes: s, gesture: i },
        bubbles: !0,
        composed: !0
      })),
      history: (s) => this.dispatchEvent(new CustomEvent("history-request", {
        detail: { action: s },
        bubbles: !0,
        composed: !0
      })),
      preset: (s) => this.dispatchEvent(new CustomEvent("preset-change", {
        detail: { state: s, values: this.store.getParameterValues() },
        bubbles: !0,
        composed: !0
      }))
    }));
    this.attachShadow({ mode: "open" });
  }
  connectedCallback() {
    if (this.app) return;
    const s = document.createElement("style");
    s.textContent = ka;
    const i = document.createElement("div");
    this.shadowRoot.replaceChildren(s, i);
    const n = this.store;
    this.app = fa({ render: () => Do(_2) }), this.app.provide(Zt, n), this.app.mount(i);
  }
  disconnectedCallback() {
    queueMicrotask(() => {
      var s;
      this.isConnected || ((s = this.app) == null || s.unmount(), this.app = void 0);
    });
  }
  getState() {
    return this.store.getState();
  }
  getParameterValues() {
    return this.store.getParameterValues();
  }
  /** Silent hydration. Accepts a LxrState, a value map, or JSON text. Throws on bad input without mutating. */
  loadState(s) {
    this.store.loadState(s);
  }
  /** Silent value updates; unknown ids and non-finite values are ignored. */
  setParameters(s) {
    this.store.setParameters(s);
  }
  /** A host history's availability: shows undo/redo buttons in the title bar; null hides them. */
  set historyState(s) {
    this.store.history.value = s ? { ...s } : null;
  }
  get historyState() {
    return this.store.history.value;
  }
  /** 1 while the drum sounds, shown in the title bar. */
  set voiceActivity(s) {
    this.store.activity.value = s;
  }
  get voiceActivity() {
    return this.store.activity.value;
  }
}
function L2() {
  const e = customElements.get("lxr-editor");
  return e || (customElements.define("lxr-editor", xi), xi);
}
export {
  xi as LxrEditorElement,
  L2 as registerLxrEditor
};
