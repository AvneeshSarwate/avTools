var Es = Object.defineProperty;
var Hs = (e, t, i) => t in e ? Es(e, t, { enumerable: !0, configurable: !0, writable: !0, value: i }) : e[t] = i;
var Ci = (e, t, i) => Hs(e, typeof t != "symbol" ? t + "" : t, i);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function rn(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const i of e.split(",")) t[i] = 1;
  return (i) => i in t;
}
const G = {}, ft = [], Ve = () => {
}, ko = () => !1, yi = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), bi = (e) => e.startsWith("onUpdate:"), se = Object.assign, ln = (e, t) => {
  const i = e.indexOf(t);
  i > -1 && e.splice(i, 1);
}, qs = Object.prototype.hasOwnProperty, W = (e, t) => qs.call(e, t), C = Array.isArray, Qe = (e) => Ft(e) === "[object Map]", li = (e) => Ft(e) === "[object Set]", Ln = (e) => Ft(e) === "[object Date]", D = (e) => typeof e == "function", te = (e) => typeof e == "string", We = (e) => typeof e == "symbol", K = (e) => e !== null && typeof e == "object", Fo = (e) => (K(e) || D(e)) && D(e.then) && D(e.catch), Oo = Object.prototype.toString, Ft = (e) => Oo.call(e), Vs = (e) => Ft(e).slice(8, -1), So = (e) => Ft(e) === "[object Object]", cn = (e) => te(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Lt = /* @__PURE__ */ rn(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Ws = 1e4, xi = (e) => {
  let t = /* @__PURE__ */ Object.create(null), i = 0;
  return ((n) => {
    const o = t[n];
    return o !== void 0 ? o : (++i > Ws && (t = /* @__PURE__ */ Object.create(null), i = 1), t[n] = e(n));
  });
}, Ns = /-\w/g, Se = /* @__PURE__ */ xi((e) => e.replace(Ns, (t) => t.slice(1).toUpperCase())), Is = /\B([A-Z])/g, nt = /* @__PURE__ */ xi(
  (e) => e.replace(Is, "-$1").toLowerCase()
), Ao = /* @__PURE__ */ xi((e) => e.charAt(0).toUpperCase() + e.slice(1)), Li = /* @__PURE__ */ xi((e) => e ? `on${Ao(e)}` : ""), qe = (e, t) => !Object.is(e, t), ai = (e, ...t) => {
  for (let i = 0; i < e.length; i++)
    e[i](...t);
}, Mo = (e, t, i, n = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: n,
    value: i
  });
}, un = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let Rn;
const wi = () => Rn || (Rn = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function fn(e) {
  if (C(e)) {
    const t = {};
    for (let i = 0; i < e.length; i++) {
      const n = e[i], o = te(n) ? Bs(n) : fn(n);
      if (o)
        for (const s in o)
          t[s] = o[s];
    }
    return t;
  } else if (te(e) || K(e))
    return e;
}
const $s = /;(?![^(]*\))/g, zs = /:([^]+)/, Ks = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Bs(e) {
  const t = {};
  return e.replace(Ks, (i) => i.startsWith("/*") ? "" : i).split($s).forEach((i) => {
    if (i) {
      const n = i.split(zs);
      n.length > 1 && (t[n[0].trim()] = n[1].trim());
    }
  }), t;
}
function _t(e) {
  let t = "";
  if (te(e))
    t = e;
  else if (C(e))
    for (let i = 0; i < e.length; i++) {
      const n = _t(e[i]);
      n && (t += n + " ");
    }
  else if (K(e))
    for (const i in e)
      e[i] && (t += i + " ");
  return t.trim();
}
const js = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Us = /* @__PURE__ */ rn(js);
function To(e) {
  return !!e || e === "";
}
function Gs(e, t, i) {
  if (e.length !== t.length) return !1;
  let n = !0;
  for (let o = 0; n && o < e.length; o++)
    n = _i(e[o], t[o], i);
  return n;
}
function Dn(e, t, i) {
  if (e.size !== t.size) return !1;
  const n = Array.from(t), o = new Uint8Array(n.length);
  for (const s of e) {
    let a = -1;
    for (let r = 0; r < n.length; r++)
      if (!o[r] && _i(s, n[r], i)) {
        a = r;
        break;
      }
    if (a < 0) return !1;
    o[a] = 1;
  }
  return !0;
}
function Xs(e, t, i) {
  let n = Qe(e), o = Qe(t);
  if (n || o || (n = li(e), o = li(t), n || o))
    return n && o ? Dn(e, t, i) : !1;
  const s = Object.keys(e).length, a = Object.keys(t).length;
  if (s !== a)
    return !1;
  for (const r in e) {
    const l = W(e, r), d = W(t, r);
    if (l && !d || !l && d || !_i(e[r], t[r], i))
      return !1;
  }
  return Hn(e) === Hn(t);
}
function En(e, t, i, n) {
  i || (i = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [o, s] = i;
  if (o.has(e) || s.has(t))
    return o.get(e) === t && s.get(t) === e;
  o.set(e, t), s.set(t, e);
  const a = n(e, t, i);
  return o.delete(e), s.delete(t), a;
}
function _i(e, t, i) {
  if (e === t) return !0;
  let n = Ln(e), o = Ln(t);
  return n || o ? n && o ? e.getTime() === t.getTime() : !1 : (n = We(e), o = We(t), n || o ? e === t : (n = C(e), o = C(t), n || o ? n && o ? En(e, t, i, Gs) : !1 : (n = K(e), o = K(t), n || o ? !n || !o ? !1 : En(e, t, i, Xs) : String(e) === String(t))));
}
function Hn(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Ft(e) : String(e);
}
const Po = (e) => !!(e && e.__v_isRef === !0), le = (e) => te(e) ? e : e == null ? "" : C(e) || K(e) && (e.toString === Oo || !D(e.toString)) ? Po(e) ? le(e.value) : JSON.stringify(e, Co, 2) : String(e), Co = (e, t) => Po(t) ? Co(e, t.value) : Qe(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (i, [n, o], s) => (i[Ri(n, s) + " =>"] = o, i),
    {}
  )
} : li(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((i) => Ri(i))
} : We(t) ? Ri(t) : K(t) && !C(t) && !So(t) ? String(t) : t, Ri = (e, t = "") => {
  var i;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    We(e) ? `Symbol(${(i = e.description) != null ? i : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let re;
class Js {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && re && (re.active ? (this.parent = re, this.index = (re.scopes || (re.scopes = [])).push(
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
        const n = this.scopes.slice();
        for (t = 0, i = n.length; t < i; t++)
          n[t].pause();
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
        const o = this.scopes.slice();
        for (t = 0, i = o.length; t < i; t++)
          o[t].resume();
      }
      const n = this.effects.slice();
      for (t = 0, i = n.length; t < i; t++)
        n[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const i = re;
      try {
        return re = this, t();
      } finally {
        re = i;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = re, re = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (re === this)
        re = this.prevScope;
      else {
        let t = re;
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
      let i, n;
      for (i = 0, n = this.effects.length; i < n; i++)
        this.effects[i].stop();
      for (this.effects.length = 0, i = 0, n = this.cleanups.length; i < n; i++)
        this.cleanups[i]();
      if (this.cleanups.length = 0, this.scopes) {
        const o = this.scopes.slice();
        for (i = 0, n = o.length; i < n; i++)
          o[i].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const o = this.parent.scopes.pop();
        o && o !== this && (this.parent.scopes[this.index] = o, o.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function Ys() {
  return re;
}
let J;
const Di = /* @__PURE__ */ new WeakSet();
class Lo {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, re && (re.active ? re.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Di.has(this) && (Di.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Do(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, qn(this), Eo(this);
    const t = J, i = Ae;
    J = this, Ae = !0;
    try {
      return this.fn();
    } finally {
      Ho(this), J = t, Ae = i, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        pn(t);
      this.deps = this.depsTail = void 0, qn(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Di.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Ui(this) && this.run();
  }
  get dirty() {
    return Ui(this);
  }
}
let Ro = 0, Rt, Dt;
function Do(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Dt, Dt = e;
    return;
  }
  e.next = Rt, Rt = e;
}
function dn() {
  Ro++;
}
function mn() {
  if (--Ro > 0)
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
        } catch (n) {
          e || (e = n);
        }
      t = i;
    }
  }
  if (e) throw e;
}
function Eo(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Ho(e) {
  let t, i = e.depsTail, n = i;
  for (; n; ) {
    const o = n.prevDep;
    n.version === -1 ? (n === i && (i = o), pn(n), Zs(n)) : t = n, n.dep.activeLink = n.prevActiveLink, n.prevActiveLink = void 0, n = o;
  }
  e.deps = t, e.depsTail = i;
}
function Ui(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (qo(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function qo(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Nt) || (e.globalVersion = Nt, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Ui(e))))
    return;
  e.flags |= 2;
  const t = e.dep, i = J, n = Ae;
  J = e, Ae = !0;
  try {
    Eo(e);
    const o = e.fn(e._value);
    (t.version === 0 || qe(o, e._value)) && (e.flags |= 128, e._value = o, t.version++);
  } catch (o) {
    throw t.version++, o;
  } finally {
    J = i, Ae = n, Ho(e), e.flags &= -3;
  }
}
function pn(e, t = !1) {
  const { dep: i, prevSub: n, nextSub: o } = e;
  if (n && (n.nextSub = o, e.prevSub = void 0), o && (o.prevSub = n, e.nextSub = void 0), i.subs === e && (i.subs = n, !n && i.computed)) {
    i.computed.flags &= -5;
    for (let s = i.computed.deps; s; s = s.nextDep)
      pn(s, !0);
  }
  !t && !--i.sc && i.map && i.map.delete(i.key);
}
function Zs(e) {
  const { prevDep: t, nextDep: i } = e;
  t && (t.nextDep = i, e.prevDep = void 0), i && (i.prevDep = t, e.nextDep = void 0);
}
let Ae = !0;
const Vo = [];
function Ne() {
  Vo.push(Ae), Ae = !1;
}
function Ie() {
  const e = Vo.pop();
  Ae = e === void 0 ? !0 : e;
}
function qn(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const i = J;
    J = void 0;
    try {
      t();
    } finally {
      J = i;
    }
  }
}
let Nt = 0;
class Qs {
  constructor(t, i) {
    this.sub = t, this.dep = i, this.version = i.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class hn {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!J || !Ae || J === this.computed)
      return;
    let i = this.activeLink;
    if (i === void 0 || i.sub !== J)
      i = this.activeLink = new Qs(J, this), J.deps ? (i.prevDep = J.depsTail, J.depsTail.nextDep = i, J.depsTail = i) : J.deps = J.depsTail = i, Wo(i);
    else if (i.version === -1 && (i.version = this.version, i.nextDep)) {
      const n = i.nextDep;
      n.prevDep = i.prevDep, i.prevDep && (i.prevDep.nextDep = n), i.prevDep = J.depsTail, i.nextDep = void 0, J.depsTail.nextDep = i, J.depsTail = i, J.deps === i && (J.deps = n);
    }
    return i;
  }
  trigger(t) {
    this.version++, Nt++, this.notify(t);
  }
  notify(t) {
    dn();
    try {
      for (let i = this.subs; i; i = i.prevSub)
        i.sub.notify() && i.sub.dep.notify();
    } finally {
      mn();
    }
  }
}
function Wo(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let n = t.deps; n; n = n.nextDep)
        Wo(n);
    }
    const i = e.dep.subs;
    i !== e && (e.prevSub = i, i && (i.nextSub = e)), e.dep.subs = e;
  }
}
const Gi = /* @__PURE__ */ new WeakMap(), dt = /* @__PURE__ */ Symbol(
  ""
), Xi = /* @__PURE__ */ Symbol(
  ""
), It = /* @__PURE__ */ Symbol(
  ""
);
function ce(e, t, i) {
  if (Ae && J) {
    let n = Gi.get(e);
    n || Gi.set(e, n = /* @__PURE__ */ new Map());
    let o = n.get(i);
    o || (n.set(i, o = new hn()), o.map = n, o.key = i), o.track();
  }
}
function Ge(e, t, i, n, o, s) {
  const a = Gi.get(e);
  if (!a) {
    Nt++;
    return;
  }
  const r = (l) => {
    l && l.trigger();
  };
  if (dn(), t === "clear")
    a.forEach(r);
  else {
    const l = C(e), d = l && cn(i);
    if (l && i === "length") {
      const f = Number(n);
      a.forEach((p, m) => {
        (m === "length" || m === It || !We(m) && m >= f) && r(p);
      });
    } else
      switch ((i !== void 0 || a.has(void 0)) && r(a.get(i)), d && r(a.get(It)), t) {
        case "add":
          l ? d && r(a.get("length")) : (r(a.get(dt)), Qe(e) && r(a.get(Xi)));
          break;
        case "delete":
          l || (r(a.get(dt)), Qe(e) && r(a.get(Xi)));
          break;
        case "set":
          Qe(e) && r(a.get(dt));
          break;
      }
  }
  mn();
}
function vt(e) {
  const t = /* @__PURE__ */ z(e);
  return t === e || (ce(t, "iterate", It), /* @__PURE__ */ we(e)) ? t : /* @__PURE__ */ $e(e) ? /* @__PURE__ */ et(e) ? t.map((i) => it(_e(i))) : t.map(it) : t.map(_e);
}
function ki(e) {
  return ce(e = /* @__PURE__ */ z(e), "iterate", It), e;
}
function De(e, t) {
  return /* @__PURE__ */ $e(e) ? it(/* @__PURE__ */ et(e) ? _e(t) : t) : _e(t);
}
const ea = {
  __proto__: null,
  [Symbol.iterator]() {
    return Ei(this, Symbol.iterator, (e) => De(this, e));
  },
  concat(...e) {
    return vt(this).concat(
      ...e.map((t) => C(t) ? vt(t) : t)
    );
  },
  entries() {
    return Ei(this, "entries", (e) => (e[1] = De(this, e[1]), e));
  },
  every(e, t) {
    return Be(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return Be(
      this,
      "filter",
      e,
      t,
      (i) => i.map((n) => De(this, n)),
      arguments
    );
  },
  find(e, t) {
    return Be(
      this,
      "find",
      e,
      t,
      (i) => De(this, i),
      arguments
    );
  },
  findIndex(e, t) {
    return Be(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return Be(
      this,
      "findLast",
      e,
      t,
      (i) => De(this, i),
      arguments
    );
  },
  findLastIndex(e, t) {
    return Be(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return Be(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Hi(this, "includes", e);
  },
  indexOf(...e) {
    return Hi(this, "indexOf", e);
  },
  join(e) {
    return vt(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Hi(this, "lastIndexOf", e);
  },
  map(e, t) {
    return Be(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Mt(this, "pop");
  },
  push(...e) {
    return Mt(this, "push", e);
  },
  reduce(e, ...t) {
    return Wn(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Wn(this, "reduceRight", e, t);
  },
  shift() {
    return Mt(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return Be(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Mt(this, "splice", e);
  },
  toReversed() {
    return vt(this).toReversed();
  },
  toSorted(e) {
    return vt(this).toSorted(e);
  },
  toSpliced(...e) {
    return vt(this).toSpliced(...e);
  },
  unshift(...e) {
    return Mt(this, "unshift", e);
  },
  values() {
    return Ei(this, "values", (e) => De(this, e));
  }
};
function Ei(e, t, i) {
  const n = ki(e), o = n[t], s = o.call(n);
  if (n !== e && !/* @__PURE__ */ we(e)) {
    if (s[Symbol.toStringTag] === "Array Iterator") {
      const a = Object.create(Object.getPrototypeOf(s));
      return a.next = () => Vn(s.next(), i), o !== No[t] && Object.defineProperties(a, {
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
    s._next = s.next, s.next = () => Vn(s._next(), i);
  }
  return s;
}
function Vn(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const No = Array.prototype;
function Be(e, t, i, n, o, s) {
  const a = ki(e), r = a !== e && !/* @__PURE__ */ we(e), l = a[t];
  if (l !== No[t]) {
    const p = l.apply(e, s);
    return r ? _e(p) : p;
  }
  let d = i;
  a !== e && (r ? d = function(p, m) {
    return i.call(this, De(e, p), m, e);
  } : i.length > 2 && (d = function(p, m) {
    return i.call(this, p, m, e);
  }));
  const f = l.call(a, d, n);
  return r && o ? o(f) : f;
}
function Wn(e, t, i, n) {
  const o = ki(e), s = o !== e && !/* @__PURE__ */ we(e);
  let a = i, r = !1;
  o !== e && (s ? (r = n.length === 0, a = function(d, f, p) {
    return r && (r = !1, d = De(e, d)), i.call(this, d, De(e, f), p, e);
  }) : i.length > 3 && (a = function(d, f, p) {
    return i.call(this, d, f, p, e);
  }));
  const l = o[t](a, ...n);
  return r ? De(e, l) : l;
}
function Hi(e, t, i) {
  const n = /* @__PURE__ */ z(e);
  ce(n, "iterate", It);
  const o = n[t](...i);
  return (o === -1 || o === !1) && /* @__PURE__ */ yn(i[0]) ? (i[0] = /* @__PURE__ */ z(i[0]), n[t](...i)) : o;
}
function Mt(e, t, i = []) {
  Ne(), dn();
  const n = (/* @__PURE__ */ z(e))[t].apply(e, i);
  return mn(), Ie(), n;
}
const ta = /* @__PURE__ */ rn("__proto__,__v_isRef,__isVue"), Io = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(We)
);
function ia(e) {
  We(e) || (e = String(e));
  const t = /* @__PURE__ */ z(this);
  return ce(t, "has", e), t.hasOwnProperty(e);
}
class $o {
  constructor(t = !1, i = !1) {
    this._isReadonly = t, this._isShallow = i;
  }
  get(t, i, n) {
    if (i === "__v_skip") return t.__v_skip;
    const o = this._isReadonly, s = this._isShallow;
    if (i === "__v_isReactive")
      return !o;
    if (i === "__v_isReadonly")
      return o;
    if (i === "__v_isShallow")
      return s;
    if (i === "__v_raw")
      return n === (o ? s ? da : jo : s ? Bo : Ko).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(n) ? t : void 0;
    const a = C(t);
    if (!o) {
      let l;
      if (a && (l = ea[i]))
        return l;
      if (i === "hasOwnProperty")
        return ia;
    }
    const r = Reflect.get(
      t,
      i,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ fe(t) ? t : n
    );
    if ((We(i) ? Io.has(i) : ta(i)) || (o || ce(t, "get", i), s))
      return r;
    if (/* @__PURE__ */ fe(r)) {
      const l = a && cn(i) ? r : r.value;
      return o && K(l) ? /* @__PURE__ */ Yi(l) : l;
    }
    return K(r) ? o ? /* @__PURE__ */ Yi(r) : /* @__PURE__ */ Fi(r) : r;
  }
}
class zo extends $o {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, i, n, o) {
    let s = t[i];
    const a = C(t) && cn(i);
    if (!this._isShallow) {
      const d = /* @__PURE__ */ $e(s);
      if (!/* @__PURE__ */ we(n) && !/* @__PURE__ */ $e(n) && (s = /* @__PURE__ */ z(s), n = /* @__PURE__ */ z(n)), !a && /* @__PURE__ */ fe(s) && !/* @__PURE__ */ fe(n))
        return d || (s.value = n), !0;
    }
    const r = a ? Number(i) < t.length : W(t, i), l = Reflect.set(
      t,
      i,
      n,
      /* @__PURE__ */ fe(t) ? t : o
    );
    return t === /* @__PURE__ */ z(o) && l && (r ? qe(n, s) && Ge(t, "set", i, n) : Ge(t, "add", i, n)), l;
  }
  deleteProperty(t, i) {
    const n = W(t, i);
    t[i];
    const o = Reflect.deleteProperty(t, i);
    return o && n && Ge(t, "delete", i, void 0), o;
  }
  has(t, i) {
    const n = Reflect.has(t, i);
    return (!We(i) || !Io.has(i)) && ce(t, "has", i), n;
  }
  ownKeys(t) {
    return ce(
      t,
      "iterate",
      C(t) ? "length" : dt
    ), Reflect.ownKeys(t);
  }
}
class na extends $o {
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
const oa = /* @__PURE__ */ new zo(), sa = /* @__PURE__ */ new na(), aa = /* @__PURE__ */ new zo(!0);
const Ji = (e) => e, ei = (e) => Reflect.getPrototypeOf(e);
function ra(e, t, i) {
  return function(...n) {
    const o = this.__v_raw, s = /* @__PURE__ */ z(o), a = Qe(s), r = e === "entries" || e === Symbol.iterator && a, l = e === "keys" && a, d = o[e](...n), f = i ? Ji : t ? it : _e;
    return !t && ce(
      s,
      "iterate",
      l ? Xi : dt
    ), se(
      // inheriting all iterator properties
      Object.create(d),
      {
        // iterator protocol
        next() {
          const { value: p, done: m } = d.next();
          return m ? { value: p, done: m } : {
            value: r ? [f(p[0]), f(p[1])] : f(p),
            done: m
          };
        }
      }
    );
  };
}
function ti(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function la(e, t) {
  const i = {
    get(o) {
      const s = this.__v_raw, a = /* @__PURE__ */ z(s), r = /* @__PURE__ */ z(o);
      e || (qe(o, r) && ce(a, "get", o), ce(a, "get", r));
      const { has: l } = ei(a), d = t ? Ji : e ? it : _e;
      if (l.call(a, o))
        return d(s.get(o));
      if (l.call(a, r))
        return d(s.get(r));
      s !== a && s.get(o);
    },
    get size() {
      const o = this.__v_raw;
      return !e && ce(/* @__PURE__ */ z(o), "iterate", dt), o.size;
    },
    has(o) {
      const s = this.__v_raw, a = /* @__PURE__ */ z(s), r = /* @__PURE__ */ z(o);
      return e || (qe(o, r) && ce(a, "has", o), ce(a, "has", r)), o === r ? s.has(o) : s.has(o) || s.has(r);
    },
    forEach(o, s) {
      const a = this, r = a.__v_raw, l = /* @__PURE__ */ z(r), d = t ? Ji : e ? it : _e;
      return !e && ce(l, "iterate", dt), r.forEach((f, p) => o.call(s, d(f), d(p), a));
    }
  };
  return se(
    i,
    e ? {
      add: ti("add"),
      set: ti("set"),
      delete: ti("delete"),
      clear: ti("clear")
    } : {
      add(o) {
        const s = /* @__PURE__ */ z(this), a = ei(s), r = /* @__PURE__ */ z(o), l = !t && !/* @__PURE__ */ we(o) && !/* @__PURE__ */ $e(o) ? r : o;
        return a.has.call(s, l) || qe(o, l) && a.has.call(s, o) || qe(r, l) && a.has.call(s, r) || (s.add(l), Ge(s, "add", l, l)), this;
      },
      set(o, s) {
        !t && !/* @__PURE__ */ we(s) && !/* @__PURE__ */ $e(s) && (s = /* @__PURE__ */ z(s));
        const a = /* @__PURE__ */ z(this), { has: r, get: l } = ei(a);
        let d = r.call(a, o);
        d || (o = /* @__PURE__ */ z(o), d = r.call(a, o));
        const f = l.call(a, o);
        return a.set(o, s), d ? qe(s, f) && Ge(a, "set", o, s) : Ge(a, "add", o, s), this;
      },
      delete(o) {
        const s = /* @__PURE__ */ z(this), { has: a, get: r } = ei(s);
        let l = a.call(s, o);
        l || (o = /* @__PURE__ */ z(o), l = a.call(s, o)), r && r.call(s, o);
        const d = s.delete(o);
        return l && Ge(s, "delete", o, void 0), d;
      },
      clear() {
        const o = /* @__PURE__ */ z(this), s = o.size !== 0, a = o.clear();
        return s && Ge(
          o,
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
  ].forEach((o) => {
    i[o] = ra(o, e, t);
  }), i;
}
function gn(e, t) {
  const i = la(e, t);
  return (n, o, s) => o === "__v_isReactive" ? !e : o === "__v_isReadonly" ? e : o === "__v_isShallow" ? t : o === "__v_raw" ? n : Reflect.get(
    W(i, o) && o in n ? i : n,
    o,
    s
  );
}
const ca = {
  get: /* @__PURE__ */ gn(!1, !1)
}, ua = {
  get: /* @__PURE__ */ gn(!1, !0)
}, fa = {
  get: /* @__PURE__ */ gn(!0, !1)
};
const Ko = /* @__PURE__ */ new WeakMap(), Bo = /* @__PURE__ */ new WeakMap(), jo = /* @__PURE__ */ new WeakMap(), da = /* @__PURE__ */ new WeakMap();
function ma(e) {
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
function Fi(e) {
  return /* @__PURE__ */ $e(e) ? e : vn(
    e,
    !1,
    oa,
    ca,
    Ko
  );
}
// @__NO_SIDE_EFFECTS__
function pa(e) {
  return vn(
    e,
    !1,
    aa,
    ua,
    Bo
  );
}
// @__NO_SIDE_EFFECTS__
function Yi(e) {
  return vn(
    e,
    !0,
    sa,
    fa,
    jo
  );
}
function vn(e, t, i, n, o) {
  if (!K(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const s = o.get(e);
  if (s)
    return s;
  const a = ma(Vs(e));
  if (a === 0)
    return e;
  const r = new Proxy(
    e,
    a === 2 ? n : i
  );
  return o.set(e, r), r;
}
// @__NO_SIDE_EFFECTS__
function et(e) {
  return /* @__PURE__ */ $e(e) ? /* @__PURE__ */ et(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function $e(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function we(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function yn(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function z(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ z(t) : e;
}
function ha(e) {
  return !W(e, "__v_skip") && Object.isExtensible(e) && Mo(e, "__v_skip", !0), e;
}
const _e = (e) => K(e) ? /* @__PURE__ */ Fi(e) : e, it = (e) => K(e) ? /* @__PURE__ */ Yi(e) : e;
// @__NO_SIDE_EFFECTS__
function fe(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Ze(e) {
  return ga(e, !1);
}
function ga(e, t) {
  return /* @__PURE__ */ fe(e) ? e : new va(e, t);
}
class va {
  constructor(t, i) {
    this.dep = new hn(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = i ? t : /* @__PURE__ */ z(t), this._value = i ? t : _e(t), this.__v_isShallow = i;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const i = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ we(t) || /* @__PURE__ */ $e(t);
    t = n ? t : /* @__PURE__ */ z(t), qe(t, i) && (this._rawValue = t, this._value = n ? t : _e(t), this.dep.trigger());
  }
}
function R(e) {
  return /* @__PURE__ */ fe(e) ? e.value : e;
}
const ya = {
  get: (e, t, i) => t === "__v_raw" ? e : R(Reflect.get(e, t, i)),
  set: (e, t, i, n) => {
    const o = e[t];
    return /* @__PURE__ */ fe(o) && !/* @__PURE__ */ fe(i) ? (o.value = i, !0) : Reflect.set(e, t, i, n);
  }
};
function Uo(e) {
  return /* @__PURE__ */ et(e) ? e : new Proxy(e, ya);
}
class ba {
  constructor(t, i, n) {
    this.fn = t, this.setter = i, this._value = void 0, this.dep = new hn(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Nt - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !i, this.isSSR = n;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    J !== this)
      return Do(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return qo(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function xa(e, t, i = !1) {
  let n, o;
  return D(e) ? n = e : (n = e.get, o = e.set), new ba(n, o, i);
}
const ii = {}, ci = /* @__PURE__ */ new WeakMap();
let ct;
function wa(e, t = !1, i = ct) {
  if (i) {
    let n = ci.get(i);
    n || ci.set(i, n = []), n.push(e);
  }
}
function _a(e, t, i = G) {
  const { immediate: n, deep: o, once: s, scheduler: a, augmentJob: r, call: l } = i, d = (T) => o ? T : /* @__PURE__ */ we(T) || o === !1 || o === 0 ? Xe(T, 1) : Xe(T);
  let f, p, m, g, O = !1, A = !1;
  if (/* @__PURE__ */ fe(e) ? (p = () => e.value, O = /* @__PURE__ */ we(e)) : /* @__PURE__ */ et(e) ? (p = () => d(e), O = !0) : C(e) ? (A = !0, O = e.some((T) => /* @__PURE__ */ et(T) || /* @__PURE__ */ we(T)), p = () => e.map((T) => {
    if (/* @__PURE__ */ fe(T))
      return T.value;
    if (/* @__PURE__ */ et(T))
      return d(T);
    if (D(T))
      return l ? l(T, 2) : T();
  })) : D(e) ? t ? p = l ? () => l(e, 2) : e : p = () => {
    if (m) {
      Ne();
      try {
        m();
      } finally {
        Ie();
      }
    }
    const T = ct;
    ct = f;
    try {
      return l ? l(e, 3, [g]) : e(g);
    } finally {
      ct = T;
    }
  } : p = Ve, t && o) {
    const T = p, Q = o === !0 ? 1 / 0 : o;
    p = () => Xe(T(), Q);
  }
  const Y = Ys(), I = () => {
    f.stop(), Y && Y.active && ln(Y.effects, f);
  };
  if (s && t) {
    const T = t;
    t = (...Q) => {
      try {
        return T(...Q);
      } finally {
        I();
      }
    };
  }
  let H = A ? new Array(e.length).fill(ii) : ii;
  const N = (T) => {
    if (!(!(f.flags & 1) || !f.dirty && !T))
      if (t) {
        const Q = f.run();
        if (T || o || O || (A ? Q.some((P, q) => qe(P, H[q])) : qe(Q, H))) {
          const P = ct;
          Ne();
          try {
            m && m(), ct = f;
            const q = [
              Q,
              // pass undefined as the old value when it's changed for the first time
              H === ii ? void 0 : A && H[0] === ii ? [] : H,
              g
            ];
            H = Q, l ? l(t, 3, q) : (
              // @ts-expect-error
              t(...q)
            );
          } finally {
            ct = P, Ie();
          }
        }
      } else
        f.run();
  };
  return r && r(N), f = new Lo(p), f.scheduler = a ? () => a(N, !1) : N, g = (T) => wa(T, !1, f), m = f.onStop = () => {
    const T = ci.get(f);
    if (T) {
      if (l)
        l(T, 4);
      else
        for (const Q of T) Q();
      ci.delete(f);
    }
  }, t ? n ? N(!0) : H = f.run() : a ? a(N.bind(null, !0), !0) : f.run(), I.pause = f.pause.bind(f), I.resume = f.resume.bind(f), I.stop = I, I;
}
function Xe(e, t = 1 / 0, i) {
  if (t <= 0 || !K(e) || e.__v_skip || (i = i || /* @__PURE__ */ new Map(), (i.get(e) || 0) >= t))
    return e;
  if (i.set(e, t), t--, /* @__PURE__ */ fe(e))
    Xe(e.value, t, i);
  else if (C(e))
    for (let n = 0; n < e.length; n++)
      Xe(e[n], t, i);
  else if (li(e) || Qe(e))
    e.forEach((n) => {
      Xe(n, t, i);
    });
  else if (So(e)) {
    for (const n in e)
      Xe(e[n], t, i);
    for (const n of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, n) && Xe(e[n], t, i);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Gt(e, t, i, n) {
  try {
    return n ? e(...n) : e();
  } catch (o) {
    Oi(o, t, i);
  }
}
function Me(e, t, i, n) {
  if (D(e)) {
    const o = Gt(e, t, i, n);
    return o && Fo(o) && o.catch((s) => {
      Oi(s, t, i, void 0, !0);
    }), o;
  }
  if (C(e)) {
    const o = [];
    for (let s = 0; s < e.length; s++)
      o.push(Me(e[s], t, i, n));
    return o;
  }
}
function Oi(e, t, i, n = !0, o = !1) {
  const s = t ? t.vnode : null, { errorHandler: a, throwUnhandledErrorInProduction: r } = t && t.appContext.config || G;
  if (t) {
    let l = t.parent;
    const d = t.proxy, f = `https://vuejs.org/error-reference/#runtime-${i}`;
    for (; l; ) {
      const p = l.ec;
      if (p && !l.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!o || l.scope.active)) {
        for (let m = 0; m < p.length; m++)
          if (p[m](e, d, f) === !1)
            return;
      }
      l = l.parent;
    }
    if (a) {
      Ne(), Gt(a, null, 10, [
        e,
        d,
        f
      ]), Ie();
      return;
    }
  }
  ka(e, i, s, n, r);
}
function ka(e, t, i, n = !0, o = !1) {
  if (o)
    throw e;
  console.error(e);
}
const he = [];
let Oe = -1;
const Ee = [];
let Ye = null, bt = 0;
const Go = /* @__PURE__ */ Promise.resolve();
let ui = null;
function Xo(e) {
  const t = ui || Go;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Fa(e) {
  let t = Oe + 1, i = he.length;
  for (; t < i; ) {
    const n = t + i >>> 1, o = he[n], s = $t(o);
    s < e || s === e && o.flags & 2 ? t = n + 1 : i = n;
  }
  return t;
}
function bn(e) {
  if (!(e.flags & 1)) {
    const t = $t(e), i = he[he.length - 1];
    !i || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= $t(i) ? he.push(e) : he.splice(Fa(t), 0, e), e.flags |= 1, Jo();
  }
}
function Jo() {
  ui || (ui = Go.then(Qo));
}
function Oa(e) {
  if (!C(e))
    Ye && e.id === -1 ? Ye.splice(bt + 1, 0, e) : e.flags & 1 || (Ee.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      Ee.push(e[t]);
  Jo();
}
function Yo(e, t, i, n = Oe + 1) {
  for (; n < he.length; n++) {
    const o = he[n];
    if (o && o.flags & 2) {
      if (e && o.id !== e.uid || t !== void 0 && !(o.id >= t))
        continue;
      he.splice(n, 1), n = e ? n - 1 : Oe, o.flags & 4 && (o.flags &= -2), o(), o.flags & 4 || (o.flags &= -2);
    }
  }
}
function Zo(e, t, i = 0) {
  if (Ee.length) {
    let n = Ee, o = 0;
    if (t) {
      n = [];
      for (let a = 0; a < Ee.length; a++) {
        const r = Ee[a];
        (r.i !== void 0 ? !r.i || r.i.uid < i : t.has(r)) ? Ee[o++] = r : n.push(r);
      }
    }
    const s = [...new Set(n)].sort((a, r) => $t(a) - $t(r));
    if (Ee.length = o, Ye) {
      for (let a = 0; a < s.length; a++)
        Ye.push(s[a]);
      return;
    }
    for (Ye = s, bt = 0; bt < Ye.length; bt++) {
      const a = Ye[bt];
      a.flags & 4 && (a.flags &= -2), a.flags & 8 || a(), a.flags &= -2;
    }
    Ye = null, bt = 0;
  }
}
let qi = !1;
function Sa(e, t) {
  if (qi) {
    e();
    return;
  }
  const i = t === void 0 ? void 0 : new Set(Ee);
  e(), qi = !0;
  try {
    Yo(void 0, t), Zo(void 0, i, t);
  } finally {
    qi = !1;
  }
}
const $t = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function Qo(e) {
  try {
    for (Oe = 0; Oe < he.length; Oe++) {
      const t = he[Oe];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Gt(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Oe < he.length; Oe++) {
      const t = he[Oe];
      t && (t.flags &= -2);
    }
    Oe = -1, he.length = 0, Zo(), ui = null, (he.length || Ee.length) && Qo();
  }
}
let xe = null, es = null;
function fi(e) {
  const t = xe;
  return xe = e, es = e && e.type.__scopeId || null, t;
}
function Aa(e, t = xe, i) {
  if (!t || e._n)
    return e;
  const n = (...o) => {
    n._d && pi(-1);
    const s = fi(t), a = mt.length;
    let r;
    try {
      r = e(...o);
    } finally {
      for (let l = mt.length; l > a; l--) ks();
      fi(s), n._d && pi(1);
    }
    return r;
  };
  return n._n = !0, n._c = !0, n._d = !0, n;
}
function Ma(e, t) {
  if (xe === null)
    return e;
  const i = Pi(xe), n = e.dirs || (e.dirs = []);
  for (let o = 0; o < t.length; o++) {
    let [s, a, r, l = G] = t[o];
    s && (D(s) && (s = {
      mounted: s,
      updated: s
    }), s.deep && Xe(a), n.push({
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
function rt(e, t, i, n) {
  let o = e;
  if (n === "beforeMount")
    e._mount = e;
  else if (n === "beforeUpdate") {
    const r = t && t._mount;
    r && (r._latest = e, e._mount = r);
  } else if (n === "mounted") {
    const r = e._latest;
    e._mount = e._latest = void 0, r && (o = r, r._mount = void 0);
  }
  const s = o.dirs, a = t && t.dirs;
  for (let r = 0; r < s.length; r++) {
    let l = s[r];
    a ? l.oldValue = a[r].value : n === "mounted" && l.oldValue !== void 0 && (l = se({}, l, { oldValue: void 0 }));
    let d = l.dir[n];
    d && (Ne(), Me(d, i, 8, [
      e.el,
      l,
      o,
      t
    ]), Ie());
  }
}
function Ta(e, t) {
  if (ge) {
    let i = ge.provides;
    const n = ge.parent && ge.parent.provides;
    n === i && (i = ge.provides = Object.create(n)), i[e] = t;
  }
}
function tt(e, t, i = !1) {
  const n = Mr();
  if (n || wt) {
    let o = wt ? wt._context.provides : n ? n.parent == null || n.ce ? n.vnode.appContext && n.vnode.appContext.provides : n.parent.provides : void 0;
    if (o && e in o)
      return o[e];
    if (arguments.length > 1)
      return i && D(t) ? t.call(n && n.proxy) : t;
  }
}
const Pa = /* @__PURE__ */ Symbol.for("v-scx"), Ca = () => tt(Pa);
function Vi(e, t, i) {
  return ts(e, t, i);
}
function ts(e, t, i = G) {
  const { immediate: n, deep: o, flush: s, once: a } = i, r = se({}, i), l = t && n || !t && s !== "post";
  let d;
  if (Ut) {
    if (s === "sync") {
      const g = Ca();
      d = g.__watcherHandles || (g.__watcherHandles = []);
    } else if (!l) {
      const g = () => {
      };
      return g.stop = Ve, g.resume = Ve, g.pause = Ve, g;
    }
  }
  const f = ge;
  r.call = (g, O, A) => Me(g, f, O, A);
  let p = !1;
  s === "post" ? r.scheduler = (g) => {
    g.i = f, pe(g, f && f.suspense);
  } : s !== "sync" && (p = !0, r.scheduler = (g, O) => {
    O ? g() : bn(g);
  }), r.augmentJob = (g) => {
    t && (g.flags |= 4), p && (g.flags |= 2, f && (g.id = f.uid, g.i = f));
  };
  const m = _a(e, t, r);
  return Ut && (d ? d.push(m) : l && m()), m;
}
function La(e, t, i) {
  const n = this.proxy, o = te(e) ? e.includes(".") ? is(n, e) : () => n[e] : e.bind(n, n);
  let s;
  D(t) ? s = t : (s = t.handler, i = t);
  const a = Xt(this), r = ts(o, s.bind(n), i);
  return a(), r;
}
function is(e, t) {
  const i = t.split(".");
  return () => {
    let n = e;
    for (let o = 0; o < i.length && n; o++)
      n = n[i[o]];
    return n;
  };
}
const Ra = /* @__PURE__ */ Symbol("_vte"), Si = (e) => e.__isTeleport, Wi = /* @__PURE__ */ Symbol("_leaveCb");
function Da(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const i of e)
      if (i.type !== Te) {
        t = i;
        break;
      }
  }
  return t;
}
function ns(e) {
  if (!xn(e))
    return Si(e.type) && e.children ? Da(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: i } = e;
  if (i) {
    if (t & 16)
      return i[0];
    if (t & 32 && D(i.default))
      return i.default();
  }
}
function Et(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const i = e.component.subTree;
    Et(
      Si(i.type) && ns(i) || i,
      t
    );
  } else if (e.shapeFlag & 128) {
    const i = e.suspense;
    if (i) {
      const n = i.isHydrating ? i.pendingBranch : i.activeBranch;
      n && Et(n, t.clone(n));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === ie && C(e.children)) {
    const i = us(e.children, !1);
    i && Et(i, t);
  }
}
function Zi(e) {
  if (e.component)
    return Zi(e.component.subTree);
  if (e.type === ie) {
    const t = C(e.children) && us(e.children, !1);
    return t ? Zi(t) : void 0;
  }
  if (e.type !== Te)
    return e;
}
// @__NO_SIDE_EFFECTS__
function Ai(e, t) {
  return D(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    se({ name: e.name }, t, { setup: e })
  ) : e;
}
function os(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Nn(e, t) {
  let i;
  return !!((i = Object.getOwnPropertyDescriptor(e, t)) && !i.configurable);
}
const di = /* @__PURE__ */ new WeakMap();
function Ht(e, t, i, n, o = !1) {
  if (C(e)) {
    e.forEach(
      (A, Y) => Ht(
        A,
        t && (C(t) ? t[Y] : t),
        i,
        n,
        o
      )
    );
    return;
  }
  if (qt(n) && !o) {
    n.shapeFlag & 512 && n.type.__asyncResolved && n.component.subTree.component && Ht(e, t, i, n.component.subTree);
    return;
  }
  const s = n.shapeFlag & 4 ? Pi(n.component) : n.el, a = o ? null : s, { i: r, r: l } = e, d = t && t.r, f = r.refs === G ? r.refs = {} : r.refs, p = r.setupState, m = /* @__PURE__ */ z(p), g = p === G ? ko : (A) => Nn(f, A) ? !1 : W(m, A), O = (A, Y) => !(Y && Nn(f, Y));
  if (d != null && d !== l) {
    if (In(t), te(d))
      f[d] = null, g(d) && (p[d] = null);
    else if (/* @__PURE__ */ fe(d)) {
      const A = t;
      O(d, A.k) && (d.value = null), A.k && (f[A.k] = null);
    }
  }
  if (D(l))
    Gt(l, r, 12, [a, f]);
  else {
    const A = te(l), Y = /* @__PURE__ */ fe(l);
    if (A || Y) {
      const I = () => {
        if (e.f) {
          const H = A ? g(l) ? p[l] : f[l] : O() || !e.k ? l.value : f[e.k];
          if (o)
            C(H) && ln(H, s);
          else if (C(H))
            H.includes(s) || H.push(s);
          else if (A)
            f[l] = [s], g(l) && (p[l] = f[l]);
          else {
            const N = [s];
            O(l, e.k) && (l.value = N), e.k && (f[e.k] = N);
          }
        } else A ? (f[l] = a, g(l) && (p[l] = a)) : Y && (O(l, e.k) && (l.value = a), e.k && (f[e.k] = a));
      };
      if (a) {
        const H = () => {
          I(), di.delete(e);
        };
        H.id = -1, di.set(e, H), pe(H, i);
      } else
        In(e), I();
    }
  }
}
function In(e) {
  const t = di.get(e);
  t && (t.flags |= 8, di.delete(e));
}
wi().requestIdleCallback;
wi().cancelIdleCallback;
const qt = (e) => !!e.type.__asyncLoader, xn = (e) => e.type.__isKeepAlive;
function Ea(e, t) {
  ss(e, "a", t);
}
function Ha(e, t) {
  ss(e, "da", t);
}
function ss(e, t, i = ge) {
  const n = e.__wdc || (e.__wdc = () => {
    let o = i;
    for (; o; ) {
      if (o.isDeactivated)
        return;
      o = o.parent;
    }
    return e();
  });
  if (zt(t, n, i), i) {
    let o = i.parent;
    for (; o && o.parent; )
      xn(o.parent.vnode) && qa(n, t, i, o), o = o.parent;
  }
}
function qa(e, t, i, n) {
  const o = zt(
    t,
    e,
    n,
    !0
    /* prepend */
  ), s = zt(
    "um",
    () => ln(n[t], o),
    i
  );
  s.flags = 16;
}
function zt(e, t, i = ge, n = !1) {
  if (i) {
    const o = i[e] || (i[e] = []), s = t.__weh || (t.__weh = (...a) => {
      Ne();
      const r = Xt(i), l = Me(t, i, e, a);
      return r(), Ie(), l;
    });
    return n ? o.unshift(s) : o.push(s), s;
  }
}
const Je = (e) => (t, i = ge) => {
  (!Ut || e === "sp") && zt(e, (...n) => t(...n), i);
}, Va = Je("bm"), Wa = Je("m"), Na = Je(
  "bu"
), Ia = Je("u"), $a = Je(
  "bum"
), za = Je("um"), Ka = Je(
  "sp"
), Ba = Je("rtg"), ja = Je("rtc");
function Ua(e, t = ge) {
  zt("ec", e, t);
}
const Ga = /* @__PURE__ */ Symbol.for("v-ndc");
function ut(e, t, i, n) {
  let o;
  const s = i, a = C(e);
  if (a || te(e)) {
    const r = a && /* @__PURE__ */ et(e);
    let l = !1, d = !1;
    r && (l = !/* @__PURE__ */ we(e), d = /* @__PURE__ */ $e(e), e = ki(e)), o = new Array(e.length);
    for (let f = 0, p = e.length; f < p; f++)
      o[f] = t(
        l ? d ? it(_e(e[f])) : _e(e[f]) : e[f],
        f,
        void 0,
        s
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      o = [];
    else {
      o = new Array(e);
      for (let r = 0; r < e; r++)
        o[r] = t(r + 1, r, void 0, s);
    }
  else if (K(e))
    if (e[Symbol.iterator])
      o = Array.from(
        e,
        (r, l) => t(r, l, void 0, s)
      );
    else {
      const r = Object.keys(e);
      o = new Array(r.length);
      for (let l = 0, d = r.length; l < d; l++) {
        const f = r[l];
        o[l] = t(e[f], f, l, s);
      }
    }
  else
    o = [];
  return o;
}
const Qi = (e) => e ? Ms(e) ? Pi(e) : Qi(e.parent) : null, Vt = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ se(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => Qi(e.parent),
    $root: (e) => Qi(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => rs(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      bn(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Xo.bind(e.proxy)),
    $watch: (e) => La.bind(e)
  })
), Ni = (e, t) => e !== G && !e.__isScriptSetup && W(e, t), Xa = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: i, setupState: n, data: o, props: s, accessCache: a, type: r, appContext: l } = e;
    if (t[0] !== "$") {
      const m = a[t];
      if (m !== void 0)
        switch (m) {
          case 1:
            return n[t];
          case 2:
            return o[t];
          case 4:
            return i[t];
          case 3:
            return s[t];
        }
      else {
        if (Ni(n, t))
          return a[t] = 1, n[t];
        if (o !== G && W(o, t))
          return a[t] = 2, o[t];
        if (W(s, t))
          return a[t] = 3, s[t];
        if (i !== G && W(i, t))
          return a[t] = 4, i[t];
        en && (a[t] = 0);
      }
    }
    const d = Vt[t];
    let f, p;
    if (d)
      return t === "$attrs" && ce(e.attrs, "get", ""), d(e);
    if (
      // css module (injected by vue-loader)
      (f = r.__cssModules) && (f = f[t])
    )
      return f;
    if (i !== G && W(i, t))
      return a[t] = 4, i[t];
    if (
      // global properties
      p = l.config.globalProperties, W(p, t)
    )
      return p[t];
  },
  set({ _: e }, t, i) {
    const { data: n, setupState: o, ctx: s } = e;
    return Ni(o, t) ? (o[t] = i, !0) : n !== G && W(n, t) ? (n[t] = i, !0) : W(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (s[t] = i, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: i, ctx: n, appContext: o, props: s, type: a }
  }, r) {
    let l;
    return !!(i[r] || e !== G && r[0] !== "$" && W(e, r) || Ni(t, r) || W(s, r) || W(n, r) || W(Vt, r) || W(o.config.globalProperties, r) || (l = a.__cssModules) && l[r]);
  },
  defineProperty(e, t, i) {
    return i.get != null ? e._.accessCache[t] = 0 : W(i, "value") && this.set(e, t, i.value, null), Reflect.defineProperty(e, t, i);
  }
};
function $n(e) {
  return C(e) ? e.reduce(
    (t, i) => (t[i] = null, t),
    {}
  ) : e;
}
let en = !0;
function Ja(e) {
  const t = rs(e), i = e.proxy, n = e.ctx;
  en = !1, t.beforeCreate && zn(t.beforeCreate, e, "bc");
  const {
    // state
    data: o,
    computed: s,
    methods: a,
    watch: r,
    provide: l,
    inject: d,
    // lifecycle
    created: f,
    beforeMount: p,
    mounted: m,
    beforeUpdate: g,
    updated: O,
    activated: A,
    deactivated: Y,
    beforeDestroy: I,
    beforeUnmount: H,
    destroyed: N,
    unmounted: T,
    render: Q,
    renderTracked: P,
    renderTriggered: q,
    errorCaptured: ee,
    serverPrefetch: Pe,
    // public API
    expose: ze,
    inheritAttrs: ot,
    // assets
    components: ht,
    directives: gt,
    filters: Ot
  } = t;
  if (d && Ya(d, n, null), a)
    for (const Z in a) {
      const X = a[Z];
      D(X) && (n[Z] = X.bind(i));
    }
  if (o) {
    const Z = o.call(i, i);
    K(Z) && (e.data = /* @__PURE__ */ Fi(Z));
  }
  if (en = !0, s)
    for (const Z in s) {
      const X = s[Z], st = D(X) ? X.bind(i, i) : D(X.get) ? X.get.bind(i, i) : Ve, Zt = !D(X) && D(X.set) ? X.set.bind(i) : Ve, at = oe({
        get: st,
        set: Zt
      });
      Object.defineProperty(n, Z, {
        enumerable: !0,
        configurable: !0,
        get: () => at.value,
        set: (ke) => at.value = ke
      });
    }
  if (r)
    for (const Z in r)
      as(r[Z], n, i, Z);
  if (l) {
    const Z = D(l) ? l.call(i) : l;
    Reflect.ownKeys(Z).forEach((X) => {
      Ta(X, Z[X]);
    });
  }
  f && zn(f, e, "c");
  function de(Z, X) {
    C(X) ? X.forEach((st) => Z(st.bind(i))) : X && Z(X.bind(i));
  }
  if (de(Va, p), de(Wa, m), de(Na, g), de(Ia, O), de(Ea, A), de(Ha, Y), de(Ua, ee), de(ja, P), de(Ba, q), de($a, H), de(za, T), de(Ka, Pe), C(ze))
    if (ze.length) {
      const Z = e.exposed || (e.exposed = {});
      ze.forEach((X) => {
        Object.defineProperty(Z, X, {
          get: () => i[X],
          set: (st) => i[X] = st,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  Q && e.render === Ve && (e.render = Q), ot != null && (e.inheritAttrs = ot), ht && (e.components = ht), gt && (e.directives = gt), Pe && os(e);
}
function Ya(e, t, i = Ve) {
  C(e) && (e = tn(e));
  for (const n in e) {
    const o = e[n];
    let s;
    K(o) ? "default" in o ? s = tt(
      o.from || n,
      o.default,
      !0
    ) : s = tt(o.from || n) : s = tt(o), /* @__PURE__ */ fe(s) ? Object.defineProperty(t, n, {
      enumerable: !0,
      configurable: !0,
      get: () => s.value,
      set: (a) => s.value = a
    }) : t[n] = s;
  }
}
function zn(e, t, i) {
  Me(
    C(e) ? e.map((n) => n.bind(t.proxy)) : e.bind(t.proxy),
    t,
    i
  );
}
function as(e, t, i, n) {
  let o = n.includes(".") ? is(i, n) : () => i[n];
  if (te(e)) {
    const s = t[e];
    D(s) && Vi(o, s);
  } else if (D(e))
    Vi(o, e.bind(i));
  else if (K(e))
    if (C(e))
      e.forEach((s) => as(s, t, i, n));
    else {
      const s = D(e.handler) ? e.handler.bind(i) : t[e.handler];
      D(s) && Vi(o, s, e);
    }
}
function rs(e) {
  const t = e.type, { mixins: i, extends: n } = t, {
    mixins: o,
    optionsCache: s,
    config: { optionMergeStrategies: a }
  } = e.appContext, r = s.get(t);
  let l;
  return r ? l = r : !o.length && !i && !n ? l = t : (l = {}, o.length && o.forEach(
    (d) => mi(l, d, a, !0)
  ), mi(l, t, a)), K(t) && s.set(t, l), l;
}
function mi(e, t, i, n = !1) {
  const { mixins: o, extends: s } = t;
  s && mi(e, s, i, !0), o && o.forEach(
    (a) => mi(e, a, i, !0)
  );
  for (const a in t)
    if (!(n && a === "expose")) {
      const r = Za[a] || i && i[a];
      e[a] = r ? r(e[a], t[a]) : t[a];
    }
  return e;
}
const Za = {
  data: Kn,
  props: Bn,
  emits: Bn,
  // objects
  methods: Pt,
  computed: Pt,
  // lifecycle
  beforeCreate: me,
  created: me,
  beforeMount: me,
  mounted: me,
  beforeUpdate: me,
  updated: me,
  beforeDestroy: me,
  beforeUnmount: me,
  destroyed: me,
  unmounted: me,
  activated: me,
  deactivated: me,
  errorCaptured: me,
  serverPrefetch: me,
  // assets
  components: Pt,
  directives: Pt,
  // watch
  watch: er,
  // provide / inject
  provide: Kn,
  inject: Qa
};
function Kn(e, t) {
  return t ? e ? function() {
    return se(
      D(e) ? e.call(this, this) : e,
      D(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Qa(e, t) {
  return Pt(tn(e), tn(t));
}
function tn(e) {
  if (C(e)) {
    const t = {};
    for (let i = 0; i < e.length; i++)
      t[e[i]] = e[i];
    return t;
  }
  return e;
}
function me(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Pt(e, t) {
  return e ? se(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Bn(e, t) {
  return e ? C(e) && C(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : se(
    /* @__PURE__ */ Object.create(null),
    $n(e),
    $n(t ?? {})
  ) : t;
}
function er(e, t) {
  if (!e) return t;
  if (!t) return e;
  const i = se(/* @__PURE__ */ Object.create(null), e);
  for (const n in t)
    i[n] = me(e[n], t[n]);
  return i;
}
function ls() {
  return {
    app: null,
    config: {
      isNativeTag: ko,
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
let tr = 0;
function ir(e, t) {
  return function(n, o = null) {
    D(n) || (n = se({}, n)), o != null && !K(o) && (o = null);
    const s = ls(), a = /* @__PURE__ */ new WeakSet(), r = [];
    let l = !1;
    const d = s.app = {
      _uid: tr++,
      _component: n,
      _props: o,
      _container: null,
      _context: s,
      _instance: null,
      version: Er,
      get config() {
        return s.config;
      },
      set config(f) {
      },
      use(f, ...p) {
        return a.has(f) || (f && D(f.install) ? (a.add(f), f.install(d, ...p)) : D(f) && (a.add(f), f(d, ...p))), d;
      },
      mixin(f) {
        return s.mixins.includes(f) || s.mixins.push(f), d;
      },
      component(f, p) {
        return p ? (s.components[f] = p, d) : s.components[f];
      },
      directive(f, p) {
        return p ? (s.directives[f] = p, d) : s.directives[f];
      },
      mount(f, p, m) {
        if (!l) {
          const g = d._ceVNode || ue(n, o);
          return g.appContext = s, m === !0 ? m = "svg" : m === !1 && (m = void 0), e(g, f, m), l = !0, d._container = f, f.__vue_app__ = d, Pi(g.component);
        }
      },
      onUnmount(f) {
        r.push(f);
      },
      unmount() {
        l && (Me(
          r,
          d._instance,
          16
        ), e(null, d._container), delete d._container.__vue_app__);
      },
      provide(f, p) {
        return s.provides[f] = p, d;
      },
      runWithContext(f) {
        const p = wt;
        wt = d;
        try {
          return f();
        } finally {
          wt = p;
        }
      }
    };
    return d;
  };
}
let wt = null;
const nr = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Se(t)}Modifiers`] || e[`${nt(t)}Modifiers`];
function or(e, t, ...i) {
  if (e.isUnmounted) return;
  const n = e.vnode.props || G;
  let o = i;
  const s = t.startsWith("update:"), a = s && nr(n, t.slice(7));
  a && (a.trim && (o = i.map((f) => te(f) ? f.trim() : f)), a.number && (o = o.map(un)));
  let r, l = n[r = Li(t)] || // also try camelCase event handler (#2249)
  n[r = Li(Se(t))];
  !l && s && (l = n[r = Li(nt(t))]), l && Me(
    l,
    e,
    6,
    o
  );
  const d = n[r + "Once"];
  if (d) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[r])
      return;
    e.emitted[r] = !0, Me(
      d,
      e,
      6,
      o
    );
  }
}
const sr = /* @__PURE__ */ new WeakMap();
function cs(e, t, i = !1) {
  const n = i ? sr : t.emitsCache, o = n.get(e);
  if (o !== void 0)
    return o;
  const s = e.emits;
  let a = {}, r = !1;
  if (!D(e)) {
    const l = (d) => {
      const f = cs(d, t, !0);
      f && (r = !0, se(a, f));
    };
    !i && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !s && !r ? (K(e) && n.set(e, null), null) : (C(s) ? s.forEach((l) => a[l] = null) : se(a, s), K(e) && n.set(e, a), a);
}
function Mi(e, t) {
  return !e || !yi(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), W(e, t[0].toLowerCase() + t.slice(1)) || W(e, nt(t)) || W(e, t));
}
function jn(e) {
  const {
    type: t,
    vnode: i,
    proxy: n,
    withProxy: o,
    propsOptions: [s],
    slots: a,
    attrs: r,
    emit: l,
    render: d,
    renderCache: f,
    props: p,
    data: m,
    setupState: g,
    ctx: O,
    inheritAttrs: A
  } = e, Y = fi(e);
  let I, H;
  try {
    if (i.shapeFlag & 4) {
      const T = o || n, Q = T;
      I = He(
        d.call(
          Q,
          T,
          f,
          p,
          g,
          m,
          O
        )
      ), H = r;
    } else {
      const T = t;
      I = He(
        T.length > 1 ? T(
          p,
          { attrs: r, slots: a, emit: l }
        ) : T(
          p,
          null
        )
      ), H = t.props ? r : ar(r);
    }
  } catch (T) {
    mt.length = 0, Oi(T, e, 1), I = ue(Te);
  }
  let N = I;
  if (H && A !== !1) {
    const T = Object.keys(H), { shapeFlag: Q } = N;
    T.length && Q & 7 && (s && T.some(bi) && (H = rr(
      H,
      s
    )), N = kt(N, H, !1, !0));
  }
  if (i.dirs && (N = kt(N, null, !1, !0), N.dirs = N.dirs ? N.dirs.concat(i.dirs) : i.dirs), i.transition) {
    const T = Si(N.type) && ns(N) || N;
    Et(T, i.transition);
  }
  return I = N, fi(Y), I;
}
function us(e, t = !0) {
  let i;
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (Bt(o)) {
      if (o.type !== Te || o.children === "v-if") {
        if (i)
          return;
        i = o;
      }
    } else
      return;
  }
  return i;
}
const ar = (e) => {
  let t;
  for (const i in e)
    (i === "class" || i === "style" || yi(i)) && ((t || (t = {}))[i] = e[i]);
  return t;
}, rr = (e, t) => {
  const i = {};
  for (const n in e)
    (!bi(n) || !(n.slice(9) in t)) && (i[n] = e[n]);
  return i;
};
function lr(e, t, i) {
  const { props: n, children: o, component: s } = e, { props: a, children: r, patchFlag: l } = t, d = s.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (i && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return n ? Un(n, a, d) : !!a;
    if (l & 8) {
      const f = t.dynamicProps;
      for (let p = 0; p < f.length; p++) {
        const m = f[p];
        if (fs(a, n, m) && !Mi(d, m))
          return !0;
      }
    }
  } else
    return (o || r) && (!r || !r.$stable) ? !0 : n === a ? !1 : n ? a ? Un(n, a, d) : !0 : !!a;
  return !1;
}
function Un(e, t, i) {
  const n = Object.keys(t);
  if (n.length !== Object.keys(e).length)
    return !0;
  for (let o = 0; o < n.length; o++) {
    const s = n[o];
    if (!W(e, s) || fs(t, e, s) && !Mi(i, s))
      return !0;
  }
  return !1;
}
function fs(e, t, i) {
  const n = e[i], o = t[i];
  return i === "style" && K(n) && K(o) ? !_i(n, o) : n !== o;
}
function cr({ vnode: e, parent: t, suspense: i }, n) {
  for (; t; ) {
    const o = t.subTree;
    if (o.suspense && o.suspense.activeBranch === e && (o.suspense.vnode.el = o.el = n, e = o), o === e)
      (e = t.vnode).el = n, t = t.parent;
    else
      break;
  }
  i && i.activeBranch === e && (i.vnode.el = n);
}
const ds = {}, ms = () => Object.create(ds), ps = (e) => Object.getPrototypeOf(e) === ds;
function ur(e, t, i, n = !1) {
  const o = {}, s = ms();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), hs(e, t, o, s);
  for (const a in e.propsOptions[0])
    a in o || (o[a] = void 0);
  i ? e.props = n ? o : /* @__PURE__ */ pa(o) : e.type.props ? e.props = o : e.props = s, e.attrs = s;
}
function fr(e, t, i, n) {
  const {
    props: o,
    attrs: s,
    vnode: { patchFlag: a }
  } = e, r = /* @__PURE__ */ z(o), [l] = e.propsOptions;
  let d = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (n || a > 0) && !(a & 16)
  ) {
    if (a & 8) {
      const f = e.vnode.dynamicProps;
      for (let p = 0; p < f.length; p++) {
        let m = f[p];
        if (Mi(e.emitsOptions, m))
          continue;
        const g = t[m];
        if (l)
          if (W(s, m))
            g !== s[m] && (s[m] = g, d = !0);
          else {
            const O = Se(m);
            o[O] = nn(
              l,
              r,
              O,
              g,
              e,
              !1
            );
          }
        else
          g !== s[m] && (s[m] = g, d = !0);
      }
    }
  } else {
    hs(e, t, o, s) && (d = !0);
    let f;
    for (const p in r)
      (!t || // for camelCase
      !W(t, p) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((f = nt(p)) === p || !W(t, f))) && (l ? i && // for camelCase
      (i[p] !== void 0 || // for kebab-case
      i[f] !== void 0) && (o[p] = nn(
        l,
        r,
        p,
        void 0,
        e,
        !0
      )) : delete o[p]);
    if (s !== r)
      for (const p in s)
        (!t || !W(t, p)) && (delete s[p], d = !0);
  }
  d && Ge(e.attrs, "set", "");
}
function hs(e, t, i, n) {
  const [o, s] = e.propsOptions;
  let a = !1, r;
  if (t)
    for (let l in t) {
      if (Lt(l))
        continue;
      const d = t[l];
      let f;
      o && W(o, f = Se(l)) ? !s || !s.includes(f) ? i[f] = d : (r || (r = {}))[f] = d : Mi(e.emitsOptions, l) || (!(l in n) || d !== n[l]) && (n[l] = d, a = !0);
    }
  if (s) {
    const l = /* @__PURE__ */ z(i), d = r || G;
    for (let f = 0; f < s.length; f++) {
      const p = s[f];
      i[p] = nn(
        o,
        l,
        p,
        d[p],
        e,
        !W(d, p)
      );
    }
  }
  return a;
}
function nn(e, t, i, n, o, s) {
  const a = e[i];
  if (a != null) {
    const r = W(a, "default");
    if (r && n === void 0) {
      const l = a.default;
      if (a.type !== Function && !a.skipFactory && D(l)) {
        const { propsDefaults: d } = o;
        if (i in d)
          n = d[i];
        else {
          const f = Xt(o);
          n = d[i] = l.call(
            null,
            t
          ), f();
        }
      } else
        n = l;
      o.ce && o.ce._setProp(i, n);
    }
    a[
      0
      /* shouldCast */
    ] && (s && !r ? n = !1 : a[
      1
      /* shouldCastTrue */
    ] && (n === "" || n === nt(i)) && (n = !0));
  }
  return n;
}
const dr = /* @__PURE__ */ new WeakMap();
function gs(e, t, i = !1) {
  const n = i ? dr : t.propsCache, o = n.get(e);
  if (o)
    return o;
  const s = e.props, a = {}, r = [];
  let l = !1;
  if (!D(e)) {
    const f = (p) => {
      l = !0;
      const [m, g] = gs(p, t, !0);
      se(a, m), g && r.push(...g);
    };
    !i && t.mixins.length && t.mixins.forEach(f), e.extends && f(e.extends), e.mixins && e.mixins.forEach(f);
  }
  if (!s && !l)
    return K(e) && n.set(e, ft), ft;
  if (C(s))
    for (let f = 0; f < s.length; f++) {
      const p = Se(s[f]);
      Gn(p) && (a[p] = G);
    }
  else if (s)
    for (const f in s) {
      const p = Se(f);
      if (Gn(p)) {
        const m = s[f], g = a[p] = C(m) || D(m) ? { type: m } : se({}, m), O = g.type;
        let A = !1, Y = !0;
        if (C(O))
          for (let I = 0; I < O.length; ++I) {
            const H = O[I], N = D(H) && H.name;
            if (N === "Boolean") {
              A = !0;
              break;
            } else N === "String" && (Y = !1);
          }
        else
          A = D(O) && O.name === "Boolean";
        g[
          0
          /* shouldCast */
        ] = A, g[
          1
          /* shouldCastTrue */
        ] = Y, (A || W(g, "default")) && r.push(p);
      }
    }
  const d = [a, r];
  return K(e) && n.set(e, d), d;
}
function Gn(e) {
  return e[0] !== "$" && !Lt(e);
}
const wn = (e) => e === "_" || e === "_ctx" || e === "$stable", _n = (e) => C(e) ? e.map(He) : [He(e)], mr = (e, t, i) => {
  if (t._n)
    return t;
  const n = Aa((...o) => _n(t(...o)), i);
  return n._c = !1, n;
}, vs = (e, t, i) => {
  const n = e._ctx;
  for (const o in e) {
    if (wn(o)) continue;
    const s = e[o];
    if (D(s))
      t[o] = mr(o, s, n);
    else if (s != null) {
      const a = _n(s);
      t[o] = () => a;
    }
  }
}, ys = (e, t) => {
  const i = _n(t);
  e.slots.default = () => i;
}, bs = (e, t, i) => {
  for (const n in t)
    (i || !wn(n)) && (e[n] = t[n]);
}, pr = (e, t, i) => {
  const n = e.slots = ms();
  if (e.vnode.shapeFlag & 32) {
    const o = t._;
    o ? (bs(n, t, i), i && Mo(n, "_", o, !0)) : vs(t, n);
  } else t && ys(e, t);
}, hr = (e, t, i) => {
  const { vnode: n, slots: o } = e;
  let s = !0, a = G;
  if (n.shapeFlag & 32) {
    const r = t._;
    r ? i && r === 1 ? s = !1 : bs(o, t, i) : (s = !t.$stable, vs(t, o)), a = t;
  } else t && (ys(e, t), a = { default: 1 });
  if (s)
    for (const r in o)
      !wn(r) && a[r] == null && delete o[r];
}, pe = wr;
function gr(e) {
  return vr(e);
}
function vr(e, t) {
  const i = wi();
  i.__VUE__ = !0;
  const {
    insert: n,
    remove: o,
    patchProp: s,
    createElement: a,
    createText: r,
    createComment: l,
    setText: d,
    setElementText: f,
    parentNode: p,
    nextSibling: m,
    setScopeId: g = Ve,
    insertStaticContent: O
  } = e, A = (c, u, h, x = null, v = null, b = null, k = void 0, _ = null, w = !!u.dynamicChildren) => {
    if (c === u)
      return;
    c && !Tt(c, u) && (x = Qt(c), ke(c, v, b, !0), c = null), u.patchFlag === -2 && (w = !1, u.dynamicChildren = null), u.dynamicChildren && c && c.dynamicChildren && c.dynamicChildren.hasOnce && (u.dynamicChildren === ft && (u.dynamicChildren = []), u.dynamicChildren.hasOnce = !0);
    const { type: y, ref: S, shapeFlag: F } = u;
    switch (y) {
      case Ti:
        Y(c, u, h, x);
        break;
      case Te:
        I(c, u, h, x);
        break;
      case $i:
        c == null && H(u, h, x, k);
        break;
      case ie:
        ht(
          c,
          u,
          h,
          x,
          v,
          b,
          k,
          _,
          w
        );
        break;
      default:
        F & 1 ? Q(
          c,
          u,
          h,
          x,
          v,
          b,
          k,
          _,
          w
        ) : F & 6 ? gt(
          c,
          u,
          h,
          x,
          v,
          b,
          k,
          _,
          w
        ) : (F & 64 || F & 128) && y.process(
          c,
          u,
          h,
          x,
          v,
          b,
          k,
          _,
          w,
          At
        );
    }
    S != null && v ? Ht(S, c && c.ref, b, u || c, !u) : S == null && c && c.ref != null && Ht(c.ref, null, b, c, !0);
  }, Y = (c, u, h, x) => {
    if (c == null)
      n(
        u.el = r(u.children),
        h,
        x
      );
    else {
      const v = u.el = c.el;
      u.children !== c.children && d(v, u.children);
    }
  }, I = (c, u, h, x) => {
    c == null ? n(
      u.el = l(u.children || ""),
      h,
      x
    ) : u.el = c.el;
  }, H = (c, u, h, x) => {
    [c.el, c.anchor] = O(
      c.children,
      u,
      h,
      x,
      c.el,
      c.anchor
    );
  }, N = ({ el: c, anchor: u }, h, x) => {
    let v;
    for (; c && c !== u; )
      v = m(c), n(c, h, x), c = v;
    n(u, h, x);
  }, T = ({ el: c, anchor: u }) => {
    let h;
    for (; c && c !== u; )
      h = m(c), o(c), c = h;
    o(u);
  }, Q = (c, u, h, x, v, b, k, _, w) => {
    if (u.type === "svg" ? k = "svg" : u.type === "math" && (k = "mathml"), c == null)
      P(
        u,
        h,
        x,
        v,
        b,
        k,
        _,
        w
      );
    else {
      const y = c.el && c.el._isVueCE ? c.el : null;
      try {
        y && y._beginPatch(), Pe(
          c,
          u,
          v,
          b,
          k,
          _,
          w
        );
      } finally {
        y && y._endPatch();
      }
    }
  }, P = (c, u, h, x, v, b, k, _) => {
    let w, y;
    const { props: S, shapeFlag: F, transition: M, dirs: L } = c;
    if (w = c.el = a(
      c.type,
      b,
      S && S.is,
      S
    ), F & 8 ? f(w, c.children) : F & 16 && ee(
      c.children,
      w,
      null,
      x,
      v,
      Ii(c, b),
      k,
      _
    ), L && rt(c, null, x, "created"), q(w, c, c.scopeId, k, x), S) {
      for (const j in S)
        j !== "value" && !Lt(j) && s(w, j, null, S[j], b, x);
      "value" in S && s(w, "value", null, S.value, b), (y = S.onVnodeBeforeMount) && Re(y, x, c);
    }
    L && rt(c, null, x, "beforeMount");
    const V = yr(v, M);
    V ? M.beforeEnter(w) : M && !M.persisted && (w[xr] = !0), n(w, u, h), ((y = S && S.onVnodeMounted) || V || L) && pe(() => {
      try {
        y && Re(y, x, c), V && M.enter(w), L && rt(c, null, x, "mounted");
      } finally {
      }
    }, v);
  }, q = (c, u, h, x, v) => {
    if (h && g(c, h), x)
      for (let b = 0; b < x.length; b++)
        g(c, x[b]);
    if (v) {
      let b = v.subTree;
      if (u === b || _s(b.type) && (b.ssContent === u || b.ssFallback === u)) {
        const k = v.vnode;
        q(
          c,
          k,
          k.scopeId,
          k.slotScopeIds,
          v.parent
        );
      }
    }
  }, ee = (c, u, h, x, v, b, k, _, w = 0) => {
    for (let y = w; y < c.length; y++) {
      const S = c[y] = _ ? Ue(c[y]) : He(c[y]);
      A(
        null,
        S,
        u,
        h,
        x,
        v,
        b,
        k,
        _
      );
    }
  }, Pe = (c, u, h, x, v, b, k) => {
    const _ = u.el = c.el;
    let { patchFlag: w, dynamicChildren: y, dirs: S } = u;
    w |= c.patchFlag & 16;
    const F = c.props || G, M = u.props || G;
    let L;
    if (h && lt(h, !1), (L = M.onVnodeBeforeUpdate) && Re(L, h, u, c), S && rt(u, c, h, "beforeUpdate"), h && lt(h, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    y && (!c.dynamicChildren || c.dynamicChildren.length !== y.length) && (w = 0, k = !1, y = null), (F.innerHTML && M.innerHTML == null || F.textContent && M.textContent == null) && f(_, ""), y ? ze(
      c.dynamicChildren,
      y,
      _,
      h,
      x,
      Ii(u, v),
      b
    ) : k || X(
      c,
      u,
      _,
      null,
      h,
      x,
      Ii(u, v),
      b,
      !1
    ), w > 0) {
      if (w & 16)
        ot(_, F, M, h, v);
      else if (w & 2 && F.class !== M.class && s(_, "class", null, M.class, v), w & 4 && s(_, "style", F.style, M.style, v), w & 8) {
        const V = u.dynamicProps;
        for (let j = 0; j < V.length; j++) {
          const B = V[j], ne = F[B], ae = M[B];
          (ae !== ne || B === "value") && s(_, B, ne, ae, v, h);
        }
      }
      w & 1 && c.children !== u.children && f(_, u.children);
    } else !k && y == null && ot(_, F, M, h, v);
    ((L = M.onVnodeUpdated) || S) && pe(() => {
      L && Re(L, h, u, c), S && rt(u, c, h, "updated");
    }, x);
  }, ze = (c, u, h, x, v, b, k) => {
    for (let _ = 0; _ < u.length; _++) {
      const w = c[_], y = u[_], S = w.el || Wt(w), F = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        S && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (w.type === ie || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Tt(w, y) || // - In the case of a component, it could contain anything.
        w.shapeFlag & 198) ? p(S) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          h
        )
      );
      A(
        w,
        y,
        F,
        null,
        x,
        v,
        b,
        k,
        !0
      );
    }
  }, ot = (c, u, h, x, v) => {
    if (u !== h) {
      if (u !== G)
        for (const b in u)
          !Lt(b) && !(b in h) && s(
            c,
            b,
            u[b],
            null,
            v,
            x
          );
      for (const b in h) {
        if (Lt(b)) continue;
        const k = h[b], _ = u[b];
        k !== _ && b !== "value" && s(c, b, _, k, v, x);
      }
      "value" in h && s(c, "value", u.value, h.value, v);
    }
  }, ht = (c, u, h, x, v, b, k, _, w) => {
    const y = u.el = c ? c.el : r(""), S = u.anchor = c ? c.anchor : r("");
    let { patchFlag: F, dynamicChildren: M, slotScopeIds: L } = u;
    L && (_ = _ ? _.concat(L) : L), c == null ? (n(y, h, x), n(S, h, x), ee(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      u.children || [],
      h,
      S,
      v,
      b,
      k,
      _,
      w
    )) : F > 0 && F & 64 && M && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    c.dynamicChildren && c.dynamicChildren.length === M.length ? (ze(
      c.dynamicChildren,
      M,
      h,
      v,
      b,
      k,
      _
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (u.key != null || v && u === v.subTree) && xs(
      c,
      u,
      !0
      /* shallow */
    )) : X(
      c,
      u,
      h,
      S,
      v,
      b,
      k,
      _,
      w
    );
  }, gt = (c, u, h, x, v, b, k, _, w) => {
    u.slotScopeIds = _, c == null ? u.shapeFlag & 512 ? v.ctx.activate(
      u,
      h,
      x,
      k,
      w
    ) : Ot(
      u,
      h,
      x,
      v,
      b,
      k,
      w
    ) : On(c, u, w);
  }, Ot = (c, u, h, x, v, b, k) => {
    const _ = c.component = Ar(
      c,
      x,
      v
    );
    if (xn(c) && (_.ctx.renderer = At), Tr(_, !1, k), _.asyncDep) {
      if (v && v.registerDep(
        _,
        de,
        k,
        b
      ), !c.el) {
        const w = _.subTree = ue(Te);
        I(null, w, u, h), c.placeholder = w.el;
      }
    } else
      de(
        _,
        c,
        u,
        h,
        v,
        b,
        k
      );
  }, On = (c, u, h) => {
    const x = u.component = c.component;
    if (lr(c, u, h))
      if (x.asyncDep && !x.asyncResolved) {
        u.el = c.el, u.placeholder = c.placeholder, Z(x, u, h);
        return;
      } else
        x.next = u, x.update();
    else
      u.el = c.el, u.placeholder = c.placeholder, x.vnode = u;
  }, de = (c, u, h, x, v, b, k) => {
    const _ = () => {
      if (c.isMounted) {
        let { next: F, bu: M, u: L, parent: V, vnode: j } = c;
        {
          const Ce = ws(c);
          if (Ce) {
            F && (F.el = j.el, Z(c, F, k)), Ce.asyncDep.then(() => {
              const Ke = () => {
                c.job.flags & 8 || (v && v.pendingBranch ? pe(Ke, v) : y());
              };
              Ke.flags = 48, pe(Ke, v);
            });
            return;
          }
        }
        let B = F, ne;
        lt(c, !1), F ? (F.el = j.el, Z(c, F, k)) : F = j, M && ai(M), (ne = F.props && F.props.onVnodeBeforeUpdate) && Re(ne, V, F, j), lt(c, !0);
        const ae = jn(c), Fe = c.subTree;
        c.subTree = ae, A(
          Fe,
          ae,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          p(
            Fe.el || Wt(Fe)
          ),
          // anchor may have changed if it's in a fragment
          Qt(Fe),
          c,
          v,
          b
        ), F.el = ae.el, B === null && cr(c, ae.el), L && pe(L, v), (ne = F.props && F.props.onVnodeUpdated) && pe(
          () => Re(ne, V, F, j),
          v
        );
      } else {
        let F;
        const { el: M, props: L } = u, { bm: V, m: j, parent: B, root: ne, type: ae } = c, Fe = qt(u);
        lt(c, !1), V && ai(V), !Fe && (F = L && L.onVnodeBeforeMount) && Re(F, B, u), lt(c, !0);
        {
          ne.ce && ne.ce._hasShadowRoot() && ne.ce._injectChildStyle(
            ae,
            c.parent ? c.parent.type : void 0
          );
          const Ce = c.subTree = jn(c);
          A(
            null,
            Ce,
            h,
            x,
            c,
            v,
            b
          ), u.el = Ce.el;
        }
        if (j && pe(j, v), !Fe && (F = L && L.onVnodeMounted)) {
          const Ce = u;
          pe(
            () => Re(F, B, Ce),
            v
          );
        }
        (u.shapeFlag & 256 || B && qt(B.vnode) && B.vnode.shapeFlag & 256) && c.a && pe(c.a, v), c.isMounted = !0, u = h = x = null;
      }
    };
    c.scope.on();
    const w = c.effect = new Lo(_);
    c.scope.off();
    const y = c.update = w.run.bind(w), S = c.job = w.runIfDirty.bind(w);
    S.i = c, S.id = c.uid, w.scheduler = () => bn(S), lt(c, !0), y();
  }, Z = (c, u, h) => {
    u.component = c;
    const x = c.vnode.props;
    c.vnode = u, c.next = null, fr(c, u.props, x, h), hr(c, u.children, h), Ne(), Yo(c), Ie();
  }, X = (c, u, h, x, v, b, k, _, w = !1) => {
    const y = c && c.children, S = c ? c.shapeFlag : 0, F = u.children, { patchFlag: M, shapeFlag: L } = u;
    if (M > 0) {
      if (M & 128) {
        Zt(
          y,
          F,
          h,
          x,
          v,
          b,
          k,
          _,
          w
        );
        return;
      } else if (M & 256) {
        st(
          y,
          F,
          h,
          x,
          v,
          b,
          k,
          _,
          w
        );
        return;
      }
    }
    L & 8 ? (S & 16 && St(y, v, b), F !== y && f(h, F)) : S & 16 ? L & 16 ? Zt(
      y,
      F,
      h,
      x,
      v,
      b,
      k,
      _,
      w
    ) : St(y, v, b, !0) : (S & 8 && f(h, ""), L & 16 && ee(
      F,
      h,
      x,
      v,
      b,
      k,
      _,
      w
    ));
  }, st = (c, u, h, x, v, b, k, _, w) => {
    c = c || ft, u = u || ft;
    const y = c.length, S = u.length, F = Math.min(y, S);
    let M;
    for (M = 0; M < F; M++) {
      const L = u[M] = w ? Ue(u[M]) : He(u[M]);
      A(
        c[M],
        L,
        h,
        null,
        v,
        b,
        k,
        _,
        w
      );
    }
    y > S ? St(
      c,
      v,
      b,
      !0,
      !1,
      F
    ) : ee(
      u,
      h,
      x,
      v,
      b,
      k,
      _,
      w,
      F
    );
  }, Zt = (c, u, h, x, v, b, k, _, w) => {
    let y = 0;
    const S = u.length;
    let F = c.length - 1, M = S - 1;
    for (; y <= F && y <= M; ) {
      const L = c[y], V = u[y] = w ? Ue(u[y]) : He(u[y]);
      if (Tt(L, V))
        A(
          L,
          V,
          h,
          null,
          v,
          b,
          k,
          _,
          w
        );
      else
        break;
      y++;
    }
    for (; y <= F && y <= M; ) {
      const L = c[F], V = u[M] = w ? Ue(u[M]) : He(u[M]);
      if (Tt(L, V))
        A(
          L,
          V,
          h,
          null,
          v,
          b,
          k,
          _,
          w
        );
      else
        break;
      F--, M--;
    }
    if (y > F) {
      if (y <= M) {
        const L = M + 1, V = L < S ? u[L].el : x;
        for (; y <= M; )
          A(
            null,
            u[y] = w ? Ue(u[y]) : He(u[y]),
            h,
            V,
            v,
            b,
            k,
            _,
            w
          ), y++;
      }
    } else if (y > M)
      for (; y <= F; )
        ke(c[y], v, b, !0), y++;
    else {
      const L = y, V = y, j = /* @__PURE__ */ new Map();
      for (y = V; y <= M; y++) {
        const ve = u[y] = w ? Ue(u[y]) : He(u[y]);
        ve.key != null && j.set(ve.key, y);
      }
      let B, ne = 0;
      const ae = M - V + 1;
      let Fe = !1, Ce = 0;
      const Ke = new Array(ae);
      for (y = 0; y < ae; y++) Ke[y] = 0;
      for (y = L; y <= F; y++) {
        const ve = c[y];
        if (ne >= ae) {
          ke(ve, v, b, !0);
          continue;
        }
        let Le;
        if (ve.key != null)
          Le = j.get(ve.key);
        else
          for (B = V; B <= M; B++)
            if (Ke[B - V] === 0 && Tt(ve, u[B])) {
              Le = B;
              break;
            }
        Le === void 0 ? ke(ve, v, b, !0) : (Ke[Le - V] = y + 1, Le >= Ce ? Ce = Le : Fe = !0, A(
          ve,
          u[Le],
          h,
          null,
          v,
          b,
          k,
          _,
          w
        ), ne++);
      }
      const Tn = Fe ? br(Ke) : ft;
      for (B = Tn.length - 1, y = ae - 1; y >= 0; y--) {
        const ve = V + y, Le = u[ve], Pn = u[ve + 1], Cn = ve + 1 < S ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Pn.el || Wt(Pn)
        ) : x;
        Ke[y] === 0 ? A(
          null,
          Le,
          h,
          Cn,
          v,
          b,
          k,
          _,
          w
        ) : Fe && (B < 0 || y !== Tn[B] ? at(Le, h, Cn, 2) : B--);
      }
    }
  }, at = (c, u, h, x, v = null) => {
    const { el: b, type: k, transition: _, children: w, shapeFlag: y } = c;
    if (y & 6) {
      at(c.component.subTree, u, h, x);
      return;
    }
    if (y & 128) {
      c.suspense.move(u, h, x);
      return;
    }
    if (y & 64) {
      k.move(c, u, h, At);
      return;
    }
    if (k === ie) {
      n(b, u, h);
      for (let F = 0; F < w.length; F++)
        at(w[F], u, h, x);
      n(c.anchor, u, h);
      return;
    }
    if (k === $i) {
      N(c, u, h);
      return;
    }
    if (x !== 2 && y & 1 && _)
      if (x === 0)
        _.persisted && !b[Wi] ? n(b, u, h) : (_.beforeEnter(b), n(b, u, h), pe(() => _.enter(b), v));
      else {
        const { leave: F, delayLeave: M, afterLeave: L } = _, V = () => {
          c.ctx.isUnmounted ? o(b) : n(b, u, h);
        }, j = () => {
          const B = b._isLeaving || !!b[Wi];
          b._isLeaving && b[Wi](
            !0
            /* cancelled */
          ), _.persisted && !B ? V() : F(b, () => {
            V(), L && L();
          });
        };
        M ? M(b, V, j) : j();
      }
    else
      n(b, u, h);
  }, ke = (c, u, h, x = !1, v = !1) => {
    const {
      type: b,
      props: k,
      ref: _,
      children: w,
      dynamicChildren: y,
      shapeFlag: S,
      patchFlag: F,
      dirs: M,
      cacheIndex: L,
      memo: V
    } = c;
    if ((F === -2 || y && y.hasOnce) && (v = !1), _ != null && (Ne(), Ht(_, null, h, c, !0), Ie()), L != null && (!c.ctx || c.ctx === u) && (u.renderCache[L] = void 0), S & 256 && u.ctx.deactivate(c))
      return;
    const j = S & 1 && M, B = !qt(c);
    let ne;
    if (B && (ne = k && k.onVnodeBeforeUnmount) && Re(ne, u, c), S & 6)
      Ds(c.component, h, x);
    else {
      if (S & 128) {
        c.suspense.unmount(h, x);
        return;
      }
      j && rt(c, null, u, "beforeUnmount"), S & 64 ? c.type.remove(
        c,
        u,
        h,
        At,
        x
      ) : y && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !y.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (b !== ie || F > 0 && F & 64) ? St(
        y,
        u,
        h,
        !1,
        !0
      ) : (b === ie && F & 384 || !v && S & 16) && St(w, u, h), x && Sn(c);
    }
    const ae = V != null && L == null;
    (B && (ne = k && k.onVnodeUnmounted) || j || ae) && pe(() => {
      ne && Re(ne, u, c), j && rt(c, null, u, "unmounted"), ae && (c.el = null);
    }, h);
  }, Sn = (c) => {
    const { type: u, el: h, anchor: x, transition: v } = c, b = u === ie;
    if (b && !v) {
      An(h, x);
      return;
    }
    if (u === $i) {
      T(c), v && !v.persisted && v.afterLeave && v.afterLeave();
      return;
    }
    const k = b ? Zi(c) : c, _ = () => {
      b ? p(h) && An(h, x) : o(h), v && !v.persisted && v.afterLeave && v.afterLeave();
    };
    if (k && k.shapeFlag & 1 && v && !v.persisted) {
      const { leave: w, delayLeave: y } = v, S = k.el, F = () => w(S, _);
      y ? y(S, _, F) : F();
    } else
      _();
  }, An = (c, u) => {
    let h;
    for (; c !== u; )
      h = m(c), o(c), c = h;
    o(u);
  }, Ds = (c, u, h) => {
    const { bum: x, scope: v, job: b, subTree: k, um: _, m: w, a: y } = c;
    Xn(w), Xn(y), x && ai(x), v.stop(), b ? (b.flags |= 8, ke(k, c, u, h)) : k && (k.transition = c.vnode.transition, ke(k, c, u, h)), _ && pe(_, u);
    const S = () => {
      c.isUnmounted = !0;
    };
    S.flags = 16, pe(S, u);
  }, St = (c, u, h, x = !1, v = !1, b = 0) => {
    for (let k = b; k < c.length; k++)
      ke(c[k], u, h, x, v);
  }, Qt = (c) => {
    if (c.shapeFlag & 6)
      return Qt(c.component.subTree);
    if (c.shapeFlag & 128)
      return c.suspense.next();
    const u = m(c.anchor || c.el), h = u && u[Ra];
    return h ? m(h) : u;
  }, Mn = (c, u, h) => {
    const x = c && u._vnode ? void 0 : c && c.component ? c.component.uid : Sr();
    Sa(() => {
      c == null ? u._vnode && ke(u._vnode, null, null, !0) : A(
        u._vnode || null,
        c,
        u,
        null,
        null,
        null,
        h
      ), u._vnode = c;
    }, x);
  }, At = {
    p: A,
    um: ke,
    m: at,
    r: Sn,
    mt: Ot,
    mc: ee,
    pc: X,
    pbc: ze,
    n: Qt,
    o: e
  };
  return {
    render: Mn,
    hydrate: void 0,
    createApp: ir(Mn)
  };
}
function Ii({ type: e, props: t }, i) {
  return i === "svg" && e === "foreignObject" || i === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : i;
}
function lt({ effect: e, job: t }, i) {
  i ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function yr(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function xs(e, t, i = !1) {
  const n = e.children, o = t.children;
  if (C(n) && C(o))
    for (let s = 0; s < n.length; s++) {
      const a = n[s];
      let r = o[s];
      r.shapeFlag & 1 && !r.dynamicChildren && ((r.patchFlag <= 0 || r.patchFlag === 32) && (r = o[s] = Ue(o[s]), r.el = a.el), !i && r.patchFlag !== -2 && xs(a, r)), r.type === Ti && (r.patchFlag === -1 && (r = o[s] = Ue(r)), r.el = a.el), r.type === Te && !r.el && (r.el = a.el);
    }
}
function br(e) {
  const t = e.slice(), i = [0];
  let n, o, s, a, r;
  const l = e.length;
  for (n = 0; n < l; n++) {
    const d = e[n];
    if (d !== 0) {
      if (o = i[i.length - 1], e[o] < d) {
        t[n] = o, i.push(n);
        continue;
      }
      for (s = 0, a = i.length - 1; s < a; )
        r = s + a >> 1, e[i[r]] < d ? s = r + 1 : a = r;
      d < e[i[s]] && (s > 0 && (t[n] = i[s - 1]), i[s] = n);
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
function Xn(e) {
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
  const i = e.suspense;
  return i && i.activeBranch ? Wt(i.activeBranch) : null;
}
const _s = (e) => e.__isSuspense, xr = /* @__PURE__ */ Symbol("_deferredEnter");
function wr(e, t) {
  t && t.pendingBranch ? C(e) ? t.effects.push(...e) : t.effects.push(e) : Oa(e);
}
const ie = /* @__PURE__ */ Symbol.for("v-fgt"), Ti = /* @__PURE__ */ Symbol.for("v-txt"), Te = /* @__PURE__ */ Symbol.for("v-cmt"), $i = /* @__PURE__ */ Symbol.for("v-stc"), mt = [];
let be = null;
function $(e = !1) {
  mt.push(be = e ? null : []);
}
function ks() {
  mt.pop(), be = mt[mt.length - 1] || null;
}
let Kt = 1;
function pi(e, t = !1) {
  Kt += e, e < 0 && be && t && (be.hasOnce = !0);
}
function Fs(e) {
  return e.dynamicChildren = Kt > 0 ? be || ft : null, ks(), Kt > 0 && be && be.push(e), e;
}
function U(e, t, i, n, o, s) {
  return Fs(
    E(
      e,
      t,
      i,
      n,
      o,
      s,
      !0
    )
  );
}
function on(e, t, i, n, o) {
  return Fs(
    ue(
      e,
      t,
      i,
      n,
      o,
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
const Os = ({ key: e }) => e ?? null, ri = ({
  ref: e,
  ref_key: t,
  ref_for: i
}) => (typeof e == "number" && (e = "" + e), e != null ? te(e) || /* @__PURE__ */ fe(e) || D(e) ? { i: xe, r: e, k: t, f: !!i } : e : null);
function E(e, t = null, i = null, n = 0, o = null, s = e === ie ? 0 : 1, a = !1, r = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Os(t),
    ref: t && ri(t),
    scopeId: es,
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
    patchFlag: n,
    dynamicProps: o,
    dynamicChildren: null,
    appContext: null,
    ctx: xe
  };
  return r ? (hi(l, i), s & 128 && e.normalize(l)) : i && (l.shapeFlag |= te(i) ? 8 : 16), Kt > 0 && // avoid a block node from tracking itself
  !a && // has current parent block
  be && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || s & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && be.push(l), l;
}
const ue = _r;
function _r(e, t = null, i = null, n = 0, o = null, s = !1) {
  if ((!e || e === Ga) && (e = Te), Bt(e)) {
    const r = kt(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return i && hi(r, i), Kt > 0 && !s && be && (r.shapeFlag & 6 ? be[be.indexOf(e)] = r : be.push(r)), r.patchFlag = -2, r;
  }
  if (Rr(e) && (e = e.__vccOpts), t) {
    t = kr(t);
    let { class: r, style: l } = t;
    r && !te(r) && (t.class = _t(r)), K(l) && (/* @__PURE__ */ yn(l) && !C(l) && (l = se({}, l)), t.style = fn(l));
  }
  const a = te(e) ? 1 : _s(e) ? 128 : Si(e) ? 64 : K(e) ? 4 : D(e) ? 2 : 0;
  return E(
    e,
    t,
    i,
    n,
    o,
    a,
    s,
    !0
  );
}
function kr(e) {
  return e ? /* @__PURE__ */ yn(e) ? se({}, e) : ps(e) ? se({}, e[Ps] || e) : e : null;
}
function kt(e, t, i = !1, n = !1) {
  const { props: o, ref: s, patchFlag: a, children: r, transition: l } = e, d = t ? Fr(o || {}, t) : o, f = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: d,
    key: d && Os(d),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      i && s ? C(s) ? s.concat(ri(t)) : [s, ri(t)] : ri(t)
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
  return l && n && Et(
    f,
    l.clone(f)
  ), f;
}
function Ss(e = " ", t = 0) {
  return ue(Ti, null, e, t);
}
function Jn(e = "", t = !1) {
  return t ? ($(), on(Te, null, e)) : ue(Te, null, e);
}
function He(e) {
  return e == null || typeof e == "boolean" ? ue(Te) : C(e) ? ue(
    ie,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Bt(e) ? Ue(e) : ue(Ti, null, String(e));
}
function Ue(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : kt(e);
}
function hi(e, t) {
  let i = 0;
  const { shapeFlag: n } = e;
  if (t == null)
    t = null;
  else if (C(t))
    i = 16;
  else if (typeof t == "object")
    if (n & 65) {
      const o = t.default;
      o && (o._c && (o._d = !1), hi(e, o()), o._c && (o._d = !0));
      return;
    } else {
      i = 32;
      const o = t._;
      !o && !ps(t) ? t._ctx = xe : o === 3 && xe && (xe.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (D(t)) {
    if (n & 65) {
      hi(e, { default: t });
      return;
    }
    t = { default: t, _ctx: xe }, i = 32;
  } else
    t = String(t), n & 64 ? (i = 16, t = [Ss(t)]) : i = 8;
  e.children = t, e.shapeFlag |= i;
}
function Fr(...e) {
  const t = {};
  for (let i = 0; i < e.length; i++) {
    const n = e[i];
    for (const o in n)
      if (o === "class")
        t.class !== n.class && (t.class = _t([t.class, n.class]));
      else if (o === "style")
        t.style = fn([t.style, n.style]);
      else if (yi(o)) {
        const s = t[o], a = n[o];
        a && s !== a && !(C(s) && s.includes(a)) ? t[o] = s ? [].concat(s, a) : a : a == null && s == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !bi(o) && (t[o] = a);
      } else o !== "" && (t[o] = n[o]);
  }
  return t;
}
function Re(e, t, i, n = null) {
  Me(e, t, 7, [
    i,
    n
  ]);
}
const Or = /* @__PURE__ */ ls();
let As = 0;
function Sr() {
  return As;
}
function Ar(e, t, i) {
  const n = e.type, o = (t ? t.appContext : e.appContext) || Or, s = {
    uid: As++,
    vnode: e,
    type: n,
    parent: t,
    appContext: o,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Js(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(o.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: gs(n, o),
    emitsOptions: cs(n, o),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: G,
    // inheritAttrs
    inheritAttrs: n.inheritAttrs,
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
  return s.ctx = { _: s }, s.root = t ? t.root : s, s.emit = or.bind(null, s), e.ce && e.ce(s), s;
}
let ge = null;
const Mr = () => ge || xe;
let gi, jt;
{
  const e = wi(), t = (i, n) => {
    let o;
    return (o = e[i]) || (o = e[i] = []), o.push(n), (s) => {
      o.length > 1 ? o.forEach((a) => a(s)) : o[0](s);
    };
  };
  gi = t(
    "__VUE_INSTANCE_SETTERS__",
    (i) => ge = i
  ), jt = t(
    "__VUE_SSR_SETTERS__",
    (i) => Ut = i
  );
}
const Xt = (e) => {
  const t = ge;
  return gi(e), e.scope.on(), () => {
    e.scope.off(), gi(t);
  };
}, Yn = () => {
  ge && ge.scope.off(), gi(null);
};
function Ms(e) {
  return e.vnode.shapeFlag & 4;
}
let Ut = !1;
function Tr(e, t = !1, i = !1) {
  t && jt(t);
  const { props: n, children: o } = e.vnode, s = Ms(e);
  ur(e, n, s, t), pr(e, o, i || t);
  const a = s ? Pr(e, t) : void 0;
  return t && jt(!1), a;
}
function Pr(e, t) {
  const i = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Xa);
  const { setup: n } = i;
  if (n) {
    Ne();
    const o = e.setupContext = n.length > 1 ? Lr(e) : null, s = Xt(e), a = Gt(
      n,
      e,
      0,
      [
        e.props,
        o
      ]
    ), r = Fo(a);
    if (Ie(), s(), (r || e.sp) && !qt(e) && os(e), r) {
      if (a.then(Yn, Yn), t)
        return a.then((l) => {
          jt(!0);
          try {
            Zn(e, l, t);
          } finally {
            jt(!1);
          }
        }).catch((l) => {
          Oi(l, e, 0, void 0, !0), e.ssrRender = (d, f) => f("<!---->");
        });
      e.asyncDep = a;
    } else
      Zn(e, a);
  } else
    Ts(e);
}
function Zn(e, t, i) {
  D(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : K(t) && (e.setupState = Uo(t)), Ts(e);
}
function Ts(e, t, i) {
  const n = e.type;
  e.render || (e.render = n.render || Ve);
  {
    const o = Xt(e);
    Ne();
    try {
      Ja(e);
    } finally {
      Ie(), o();
    }
  }
}
const Ps = /* @__PURE__ */ Symbol(), Cr = {
  get(e, t) {
    return ce(e, "get", ""), t === Ps ? e : e[t];
  }
};
function Lr(e) {
  const t = (i) => {
    e.exposed = i || {};
  };
  return {
    attrs: new Proxy(e.attrs, Cr),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Pi(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Uo(ha(e.exposed)), {
    get(t, i) {
      if (i in t)
        return t[i];
      if (i in Vt)
        return Vt[i](e);
    },
    has(t, i) {
      return i in t || i in Vt;
    }
  })) : e.proxy;
}
function Rr(e) {
  return D(e) && "__vccOpts" in e;
}
const oe = (e, t) => /* @__PURE__ */ xa(e, t, Ut);
function Dr(e, t, i) {
  try {
    pi(-1);
    const n = arguments.length;
    return n === 2 ? K(t) && !C(t) ? Bt(t) ? ue(e, null, [t]) : ue(e, t) : ue(e, null, t) : (n > 3 ? i = Array.prototype.slice.call(arguments, 2) : n === 3 && Bt(i) && (i = [i]), ue(e, t, i));
  } finally {
    pi(1);
  }
}
const Er = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let sn;
const Qn = typeof window < "u" && window.trustedTypes;
if (Qn)
  try {
    sn = /* @__PURE__ */ Qn.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Cs = sn ? (e) => sn.createHTML(e) : (e) => e, Hr = "http://www.w3.org/2000/svg", qr = "http://www.w3.org/1998/Math/MathML", je = typeof document < "u" ? document : null, eo = je && /* @__PURE__ */ je.createElement("template"), Vr = {
  insert: (e, t, i) => {
    t.insertBefore(e, i || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, i, n) => {
    const o = t === "svg" ? je.createElementNS(Hr, e) : t === "mathml" ? je.createElementNS(qr, e) : i ? je.createElement(e, { is: i }) : je.createElement(e);
    return e === "select" && n && n.multiple != null && o.setAttribute("multiple", n.multiple), o;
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
  insertStaticContent(e, t, i, n, o, s) {
    const a = i ? i.previousSibling : t.lastChild;
    if (o && (o === s || o.nextSibling))
      for (; t.insertBefore(o.cloneNode(!0), i), !(o === s || !(o = o.nextSibling)); )
        ;
    else {
      eo.innerHTML = Cs(
        n === "svg" ? `<svg>${e}</svg>` : n === "mathml" ? `<math>${e}</math>` : e
      );
      const r = eo.content;
      if (n === "svg" || n === "mathml") {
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
}, Wr = /* @__PURE__ */ Symbol("_vtc");
function Nr(e, t, i) {
  const n = e[Wr];
  n && (t = (t ? [t, ...n] : [...n]).join(" ")), t == null ? e.removeAttribute("class") : i ? e.setAttribute("class", t) : e.className = t;
}
const to = /* @__PURE__ */ Symbol("_vod"), Ir = /* @__PURE__ */ Symbol("_vsh"), $r = /* @__PURE__ */ Symbol(""), zr = /(?:^|;)\s*display\s*:/;
function Kr(e, t, i) {
  const n = e.style, o = te(i);
  let s = !1;
  if (i && !o) {
    if (t)
      if (te(t))
        for (const a of t.split(";")) {
          const r = a.slice(0, a.indexOf(":")).trim();
          i[r] == null && Ct(n, r, "");
        }
      else
        for (const a in t)
          i[a] == null && Ct(n, a, "");
    for (const a in i) {
      a === "display" && (s = !0);
      const r = i[a];
      r != null ? jr(
        e,
        a,
        !te(t) && t ? t[a] : void 0,
        r
      ) || Ct(n, a, r) : Ct(n, a, "");
    }
  } else if (o) {
    if (t !== i) {
      const a = n[$r];
      a && (i += ";" + a), n.cssText = i, s = zr.test(i);
    }
  } else t && e.removeAttribute("style");
  to in e && ((!o || t !== i) && (e[to] = s ? n.display : ""), e[Ir] && (n.display = "none"));
}
const ni = /\s*!important$/;
function Ct(e, t, i) {
  if (C(i))
    i.forEach((n) => Ct(e, t, n));
  else if (i == null && (i = ""), t.startsWith("--"))
    ni.test(i) ? e.setProperty(t, i.replace(ni, ""), "important") : e.setProperty(t, i);
  else {
    const n = Br(e, t);
    ni.test(i) ? e.setProperty(
      nt(n),
      i.replace(ni, ""),
      "important"
    ) : e[n] = i;
  }
}
const io = ["Webkit", "Moz", "ms"], zi = {};
function Br(e, t) {
  const i = zi[t];
  if (i)
    return i;
  let n = Se(t);
  if (n !== "filter" && n in e)
    return zi[t] = n;
  n = Ao(n);
  for (let o = 0; o < io.length; o++) {
    const s = io[o] + n;
    if (s in e)
      return zi[t] = s;
  }
  return t;
}
function jr(e, t, i, n) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && te(n) && i === n;
}
const no = "http://www.w3.org/1999/xlink";
function oo(e, t, i, n, o, s = Us(t)) {
  n && t.startsWith("xlink:") ? i == null ? e.removeAttributeNS(no, t.slice(6, t.length)) : e.setAttributeNS(no, t, i) : i == null || s && !To(i) ? e.removeAttribute(t) : e.setAttribute(
    t,
    s ? "" : We(i) ? String(i) : i
  );
}
function so(e, t, i, n, o) {
  if (t === "innerHTML" || t === "textContent") {
    i != null && (e[t] = t === "innerHTML" ? Cs(i) : i);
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
    r === "boolean" ? i = To(i) : i == null && r === "string" ? (i = "", a = !0) : r === "number" && (i = 0, a = !0);
  }
  try {
    e[t] = i;
  } catch {
  }
  a && e.removeAttribute(o || t);
}
function xt(e, t, i, n) {
  e.addEventListener(t, i, n);
}
function Ur(e, t, i, n) {
  e.removeEventListener(t, i, n);
}
const ao = /* @__PURE__ */ Symbol("_vei");
function Gr(e, t, i, n, o = null) {
  const s = e[ao] || (e[ao] = {}), a = s[t];
  if (n && a)
    a.value = n;
  else {
    const [r, l] = Yr(t);
    if (n) {
      const d = s[t] = el(
        n,
        o
      );
      xt(e, r, d, l);
    } else a && (Ur(e, r, a, l), s[t] = void 0);
  }
}
const Xr = /(Once|Passive|Capture)$/, Jr = /^on:?(?:Once|Passive|Capture)$/;
function Yr(e) {
  let t, i;
  for (; (i = e.match(Xr)) && !Jr.test(e); )
    t || (t = {}), e = e.slice(0, e.length - i[1].length), t[i[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : nt(e.slice(2)), t];
}
let Ki = 0;
const Zr = /* @__PURE__ */ Promise.resolve(), Qr = () => Ki || (Zr.then(() => Ki = 0), Ki = Date.now());
function el(e, t) {
  const i = (n) => {
    if (!n._vts)
      n._vts = Date.now();
    else if (n._vts <= i.attached)
      return;
    const o = i.value;
    if (C(o)) {
      const s = n.stopImmediatePropagation;
      n.stopImmediatePropagation = () => {
        s.call(n), n._stopped = !0;
      };
      const a = o.slice(), r = [n];
      for (let l = 0; l < a.length && !n._stopped; l++) {
        const d = a[l];
        d && Me(
          d,
          t,
          5,
          r
        );
      }
    } else
      Me(
        o,
        t,
        5,
        [n]
      );
  };
  return i.value = e, i.attached = Qr(), i;
}
const ro = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, tl = (e, t, i, n, o, s) => {
  const a = o === "svg";
  t === "class" ? Nr(e, n, a) : t === "style" ? Kr(e, i, n) : yi(t) ? bi(t) || Gr(e, t, i, n, s) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : il(e, t, n, a)) ? (so(e, t, n), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && oo(e, t, n, a, s, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (nl(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !te(n))) ? so(e, Se(t), n, s, t) : (t === "true-value" ? e._trueValue = n : t === "false-value" && (e._falseValue = n), oo(e, t, n, a));
};
function il(e, t, i, n) {
  if (n)
    return !!(t === "innerHTML" || t === "textContent" || t in e && ro(t) && D(i));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const o = e.tagName;
    if (o === "IMG" || o === "VIDEO" || o === "CANVAS" || o === "SOURCE")
      return !1;
  }
  return ro(t) && te(i) ? !1 : t in e;
}
function nl(e, t) {
  const i = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!i)
    return !1;
  const n = Se(t);
  return Array.isArray(i) ? i.some((o) => Se(o) === n) : Object.keys(i).some((o) => Se(o) === n);
}
const lo = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return C(t) ? (i) => ai(t, i) : t;
};
function ol(e) {
  e.target.composing = !0;
}
function co(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const oi = /* @__PURE__ */ Symbol("_assign"), si = /* @__PURE__ */ Symbol("_initialValue");
function Bi(e, t, i) {
  return t && (e = e.trim()), i && (e = un(e)), e;
}
const sl = {
  created(e, { modifiers: { lazy: t, trim: i, number: n } }, o) {
    e.parentNode && (e.type === "text" ? e[si] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[si] = e.defaultValue.replace(/\r\n?/g, `
`))), e[oi] = lo(o);
    const s = n || o.props && o.props.type === "number";
    xt(e, t ? "change" : "input", (a) => {
      a.target.composing || e[oi](Bi(e.value, i, s));
    }), (i || s) && xt(e, "change", () => {
      e.value = Bi(e.value, i, s);
    }), t || (xt(e, "compositionstart", ol), xt(e, "compositionend", co), xt(e, "change", co));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: i, number: n } }) {
    const o = t ?? "", s = e[si];
    delete e[si], s !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== s ? e[oi](Bi(e.value, i, n)) : e.value = o;
  },
  beforeUpdate(e, { value: t, oldValue: i, modifiers: { lazy: n, trim: o, number: s } }, a) {
    if (e[oi] = lo(a), e.composing) return;
    const r = (s || e.type === "number") && !/^0\d/.test(e.value) ? un(e.value) : e.value, l = t ?? "";
    if (r === l)
      return;
    const d = e.getRootNode();
    (d instanceof Document || d instanceof ShadowRoot) && d.activeElement === e && e.type !== "range" && (n && t === i || o && e.value.trim() === l) || (e.value = l);
  }
}, al = ["ctrl", "shift", "alt", "meta"], rl = {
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
  exact: (e, t) => al.some((i) => e[`${i}Key`] && !t.includes(i))
}, uo = (e, t) => {
  if (!e) return e;
  const i = e._withMods || (e._withMods = {}), n = t.join(".");
  return i[n] || (i[n] = ((o, ...s) => {
    for (let a = 0; a < t.length; a++) {
      const r = rl[t[a]];
      if (r && r(o, t)) return;
    }
    return e(o, ...s);
  }));
}, ll = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, fo = (e, t) => {
  const i = e._withKeys || (e._withKeys = {}), n = t.join(".");
  return i[n] || (i[n] = ((o) => {
    if (!("key" in o))
      return;
    const s = nt(o.key);
    if (t.some(
      (a) => a === s || ll[a] === s
    ))
      return e(o);
  }));
}, cl = /* @__PURE__ */ se({ patchProp: tl }, Vr);
let mo;
function ul() {
  return mo || (mo = gr(cl));
}
const fl = ((...e) => {
  const t = ul().createApp(...e), { mount: i } = t;
  return t.mount = (n) => {
    const o = ml(n);
    if (!o) return;
    const s = t._component;
    !D(s) && !s.render && !s.template && (s.template = o.innerHTML), o.nodeType === 1 && (o.textContent = "");
    const a = i(o, !1, dl(o));
    return o instanceof Element && (o.removeAttribute("v-cloak"), o.setAttribute("data-v-app", "")), a;
  }, t;
});
function dl(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function ml(e) {
  return te(e) ? document.querySelector(e) : e;
}
const pl = ':host{--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--accent-ink: #1a1203;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;--sans: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;--mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;display:block;color:var(--fg);font:11px/1.35 var(--sans)}@media(prefers-color-scheme:dark){:host{--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--accent-ink: #1a1203;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}}:host([theme="light"]){--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;color-scheme:light}:host([theme="dark"]){--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}*{box-sizing:border-box}button,select,input{font:inherit;color:inherit}.lbl{font-size:10px;color:var(--muted);letter-spacing:.02em}:focus-visible{outline:2px solid var(--mod);outline-offset:1px}.scroller{overflow-x:auto}.device{background:var(--device);border:1px solid var(--line);border-radius:4px;overflow:hidden;min-width:1160px}.titlebar{display:flex;align-items:center;gap:10px;padding:5px 10px;background:var(--panel);border-bottom:1px solid var(--line)}.titlebar h1{font-size:12px;font-weight:700;margin:0;letter-spacing:.02em}.titlebar .sp{flex:1}.pill{border:1px solid var(--line);background:var(--inset);border-radius:3px;padding:2px 7px;cursor:pointer}.pill:disabled{opacity:.4;cursor:default}.pill[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}.onoff{width:10px;height:10px;border-radius:50%;background:var(--accent);display:inline-block}.voicedots{display:inline-flex;gap:3px}.voicedots i{width:6px;height:6px;border-radius:1px;background:var(--inset);border:1px solid var(--line)}.voicedots i.on{background:var(--accent);border-color:var(--accent)}.editor{display:grid;grid-template-columns:310px 210px minmax(0,1fr);gap:1px;background:var(--line)}.sec{background:var(--device);padding:10px 12px;display:flex;flex-direction:column;gap:10px;min-width:0}.sec h2{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin:0;font-weight:600;display:flex;justify-content:space-between;gap:8px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}.row.spread{justify-content:space-between}.banks{display:flex;flex-direction:column;gap:4px}.bank{display:grid;grid-template-columns:62px repeat(8,minmax(0,1fr));gap:2px;align-items:center}.bank .bl{font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}.eb{height:22px;border:1px solid var(--line);background:var(--inset);border-radius:2px;cursor:pointer;font-family:var(--mono);font-size:10px;padding:0}.eb:hover{border-color:var(--muted)}.eb[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:600}.engname{background:var(--inset);border-radius:3px;padding:6px 8px}.engname b{font-size:13px}.knob{display:flex;flex-direction:column;align-items:center;gap:2px;width:62px;-webkit-user-select:none;user-select:none}.knob .dial{cursor:ns-resize;touch-action:none;border-radius:50%}.knob .dial:focus-visible{outline-offset:-2px}.knob .kval{cursor:text}.knob .kedit{width:64px;border:1px solid var(--mod);color:var(--fg);outline:none;-webkit-user-select:text;user-select:text}.knob.big{width:86px}.knob.off{opacity:.35}.knob.off .dial,.knob.off .kval{cursor:default}.knob svg{display:block;overflow:visible}.knob .kname{font-size:10px;font-weight:600;text-align:center}.knob .ksub{font-size:9px;color:var(--muted);text-align:center;min-height:2.4em;line-height:1.2}.knob .kval{font-family:var(--mono);font-size:10px;background:var(--inset);border-radius:2px;padding:0 4px;min-width:40px;text-align:center;white-space:nowrap}.trk{fill:none;stroke:var(--knob-track);stroke-linecap:round}.val{fill:none;stroke:var(--accent);stroke-linecap:round}.modarc{fill:none;stroke:var(--mod);stroke-linecap:round;opacity:.85}.cap{fill:var(--panel);stroke:var(--line)}.ptr{stroke:var(--fg);stroke-width:2;stroke-linecap:round}.seg{display:inline-flex;border:1px solid var(--line);border-radius:3px;overflow:hidden}.seg button{border:0;background:var(--inset);padding:3px 7px;cursor:pointer;border-right:1px solid var(--line)}.seg button:last-child{border-right:0}.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);font-weight:600}.field{display:flex;flex-direction:column;gap:3px;align-items:flex-start}.stepper{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:3px;background:var(--inset)}.stepper button{border:0;background:transparent;width:20px;cursor:pointer}.stepper button:disabled{opacity:.35;cursor:default}.stepper span{min-width:34px;text-align:center;font-family:var(--mono)}.tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:-2px 0 0}.tabs button{border:1px solid var(--line);border-bottom:0;background:var(--inset);padding:4px 10px;border-radius:3px 3px 0 0;cursor:pointer;font-weight:600}.tabs button[aria-selected=true]{background:var(--panel);color:var(--fg);box-shadow:inset 0 2px 0 var(--accent)}.tabbody{background:var(--panel);border:1px solid var(--line);border-top:0;padding:10px;border-radius:0 0 3px 3px;min-width:0}.mxwrap{overflow-x:auto}table.mx{border-collapse:separate;border-spacing:2px}.mx th{font-weight:600;font-size:10px;padding:2px 4px;white-space:nowrap}.mx thead th{color:var(--muted);text-align:center}.mx thead th.grp{font-size:9px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid var(--line)}.mx tbody th{text-align:left;min-width:96px}.mx tbody th .sub{display:block;font-weight:400;font-size:9px;color:var(--muted)}.cell{width:44px;height:22px;background:var(--inset);border-radius:2px;position:relative;cursor:ns-resize;touch-action:none;-webkit-user-select:none;user-select:none;font-family:var(--mono);font-size:9.5px;text-align:center;line-height:22px;overflow:hidden}.cell .f{position:absolute;top:3px;bottom:3px;border-radius:1px}.cell .f.p{left:50%;background:var(--mod)}.cell .f.n{right:50%;background:var(--neg)}.cell .t{position:relative;color:var(--fg)}.cell.zero .t{color:transparent}.cell:hover,.cell.dragging{outline:1px solid var(--muted)}.cell .cedit{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;border:1px solid var(--mod);background:var(--panel);color:var(--fg);font:inherit;text-align:center;padding:0;outline:none}.cell.on .t{font-weight:600}.mxfoot{display:flex;gap:14px;align-items:flex-start;margin-top:10px}.modgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:8px}.mcard{background:var(--device);border:1px solid var(--line);border-radius:3px;padding:8px;display:flex;flex-direction:column;gap:6px}.mcard header{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:700;font-size:11px}.mcard header .row{gap:4px;align-items:center}.mcard svg.plot{width:100%;height:64px;background:var(--inset);border-radius:2px;display:block}.plot .curve{fill:none;stroke:var(--mod);stroke-width:1.6}.plot .area{fill:var(--mod);opacity:.15}.plot .mid{stroke:var(--line);stroke-dasharray:2 3}.mcard .row{gap:2px;justify-content:space-between;flex-wrap:nowrap}.mcard .knob{width:48px}select{background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:2px 4px}.num{width:52px;background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:1px 4px;font-family:var(--mono)}.internals{display:flex;flex-direction:column;gap:12px}.slots{display:flex;gap:10px;flex-wrap:wrap}.slot{display:inline-flex;align-items:center;gap:4px}.slotname,.badge{font-family:var(--mono);font-size:10px;font-weight:700;color:var(--accent-ink);background:var(--mod);border-radius:2px;padding:0 4px}.igrid{display:grid;grid-template-columns:repeat(6,74px);gap:12px 8px}.icell{position:relative;display:flex;justify-content:center}.icell .badge{position:absolute;top:0;right:2px}.icell .knob .kname{min-height:2.6em;line-height:1.25}tr.off th,tr.off .cell{opacity:.35}.info{font-size:11px;line-height:1.4;color:var(--fg);background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:6px 8px;height:7.6em;overflow-y:auto}.info b{font-weight:600;margin-right:2px}.info .hint{color:var(--muted)}.sec>.info{flex:1 1 auto;height:auto;min-height:7.6em}.info .inactive{display:block;margin-top:3px;color:var(--muted);font-style:italic}.engname{display:flex;align-items:center;gap:6px}.infoicon{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:50%;border:1px solid var(--muted);color:var(--muted);font:italic 600 10px/1 Georgia,serif;cursor:help;flex:none}.infoicon:hover,.infoicon:focus-visible{color:var(--accent);border-color:var(--accent);outline:none}.device{min-width:0}.editor.lxr{grid-template-columns:260px minmax(0,1fr)}.voices{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px}.voices .eb{font-family:var(--sans);font-size:10px;height:26px}.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;align-items:start}.card{background:var(--panel);border:1px solid var(--line);border-radius:3px;padding:6px 8px 8px}.card h3{margin:0 0 6px;font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);font-weight:600}.card .row{gap:8px 6px;align-items:flex-end}.card .knob{width:54px}.choice{display:flex;flex-direction:column;gap:3px;align-items:flex-start}.choice select{max-width:120px}.card-lfo,.card-velocity{grid-column:span 2}', hl = [{ id: 0, symbol: "voice", name: "Voice", kind: "enum", min: 0, max: 4, default: 0, labels: ["Kick", "Tom", "Snare", "Cymbal", "HiHat"] }, { id: 1, symbol: "key_track", name: "Key Track", kind: "toggle", min: 0, max: 1, default: 1, labels: ["Off", "On"] }, { id: 2, symbol: "gain", name: "Gain", kind: "int", min: -24, max: 12, default: 0, unit: "dB" }, { id: 3, symbol: "tempo", name: "Tempo", kind: "int", min: 20, max: 300, default: 120, unit: "BPM" }], gl = /* @__PURE__ */ JSON.parse('[{"index":0,"id":"kick","name":"Kick","params":[{"id":1000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-29},{"id":1001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":1002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":1003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":1004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":1005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":21},{"id":1006,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":46},{"id":1007,"symbol":"pitch_decay","name":"Pitch Dec","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":26},{"id":1008,"symbol":"pitch_slope","name":"Pitch Slp","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":22},{"id":1009,"symbol":"pitch_amount","name":"Pitch Amt","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":44},{"id":1010,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":1011,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":1012,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":1013,"symbol":"fm_amount","name":"FM Amt","section":"fm","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":1014,"symbol":"fm_freq","name":"FM Freq","section":"fm","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":1015,"symbol":"fm_wave","name":"FM Wave","section":"fm","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":1016,"symbol":"fm_mode","name":"FM Mode","section":"fm","page":3,"kind":"enum","min":0,"max":1,"default":0,"labels":["FM","Mix"]},{"id":1017,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":1018,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":1019,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":1020,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":127},{"id":1021,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":1022,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":0,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":1023,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":1024,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":1025,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":1026,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":1027,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":1028,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":1029,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":1030,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":1031,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":1032,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":1033,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":1034,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":1,"id":"tom","name":"Tom","params":[{"id":2000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-19},{"id":2001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":2002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":2003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":2004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":2005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":13},{"id":2006,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":11},{"id":2007,"symbol":"pitch_decay","name":"Pitch Dec","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":93},{"id":2008,"symbol":"pitch_slope","name":"Pitch Slp","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":10},{"id":2009,"symbol":"pitch_amount","name":"Pitch Amt","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":14},{"id":2010,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":2011,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":2012,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":2013,"symbol":"fm_amount","name":"FM Amt","section":"fm","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":2014,"symbol":"fm_freq","name":"FM Freq","section":"fm","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":2015,"symbol":"fm_wave","name":"FM Wave","section":"fm","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":2016,"symbol":"fm_mode","name":"FM Mode","section":"fm","page":3,"kind":"enum","min":0,"max":1,"default":0,"labels":["FM","Mix"]},{"id":2017,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":2018,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":2019,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":2020,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":127},{"id":2021,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":2022,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":0,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":2023,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":2024,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":2025,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":2026,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":2027,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":2028,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":2029,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":2030,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","FM Amount","FM Freq","FM Wave","FM Mode","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":2031,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":2032,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":2033,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":2034,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":2,"id":"snare","name":"Snare","params":[{"id":3000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-15},{"id":3001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":1},{"id":3002,"symbol":"noise_freq","name":"Noise Frq","section":"noise","page":0,"kind":"int","min":0,"max":127,"default":127},{"id":3003,"symbol":"noise_mix","name":"Noise Mix","section":"noise","page":0,"kind":"int","min":0,"max":127,"default":61},{"id":3004,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":1,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":3005,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":3006,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":3007,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":10},{"id":3008,"symbol":"amp_repeat","name":"Repeat","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":3009,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":10},{"id":3010,"symbol":"pitch_decay","name":"Pitch Dec","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":14},{"id":3011,"symbol":"pitch_slope","name":"Pitch Slp","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":15},{"id":3012,"symbol":"pitch_amount","name":"Pitch Amt","section":"pitch","page":2,"kind":"int","min":0,"max":127,"default":81},{"id":3013,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Noise Freq","Noise Mix","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":3014,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":3015,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":3016,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":3017,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":3018,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":3019,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":127},{"id":3020,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":3021,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":0,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":3022,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":3023,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":3024,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":3025,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":3026,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":3027,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":3028,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":3029,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Noise Freq","Noise Mix","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Pitch Decay","Pitch Slope","Pitch Amount","Velocity Dest","Velocity Amount","Velocity > Vol","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":3030,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":3031,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":3032,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":3033,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":3,"id":"cymbal","name":"Cymbal","params":[{"id":4000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":67},{"id":4001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":4002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":4,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":4003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":4004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":4005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":107},{"id":4006,"symbol":"amp_repeat","name":"Repeat","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":4007,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":4008,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":4009,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":4010,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":4011,"symbol":"mod1_freq","name":"1 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":4012,"symbol":"mod2_freq","name":"2 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":-60},{"id":4013,"symbol":"mod1_gain","name":"1 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":4014,"symbol":"mod2_gain","name":"2 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":0},{"id":4015,"symbol":"mod1_wave","name":"1 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":4016,"symbol":"mod2_wave","name":"2 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":4017,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":4018,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":4019,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":4020,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":68},{"id":4021,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":4022,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":1,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":4023,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":4024,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":4025,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":4026,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":4027,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":4028,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":4029,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":4030,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":34,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Repeat","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":4031,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":4032,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":4033,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":4034,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]},{"index":4,"id":"hihat","name":"HiHat","params":[{"id":5000,"symbol":"osc_coarse","name":"Coarse","section":"osc","page":0,"kind":"int","min":-60,"max":67,"default":-10},{"id":5001,"symbol":"osc_fine","name":"Fine","section":"osc","page":0,"kind":"int","min":-63,"max":64,"default":0},{"id":5002,"symbol":"osc_wave","name":"Wave","section":"osc","page":0,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":5003,"symbol":"osc_pwm","name":"PWM","section":"osc","page":0,"kind":"int","min":0,"max":127,"default":0},{"id":5004,"symbol":"amp_attack","name":"Attack","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":0},{"id":5005,"symbol":"amp_decay","name":"Decay","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":5},{"id":5006,"symbol":"amp_slope","name":"Slope","section":"aeg","page":1,"kind":"int","min":0,"max":127,"default":6},{"id":5007,"symbol":"velo_dest","name":"Velo Dest","section":"velocity","page":2,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":5008,"symbol":"velo_amount","name":"Velo Amt","section":"velocity","page":2,"kind":"int","min":0,"max":127,"default":0},{"id":5009,"symbol":"velo_volume","name":"Velo>Vol","section":"velocity","page":2,"kind":"toggle","min":0,"max":1,"default":1,"labels":["Off","On"]},{"id":5010,"symbol":"mod1_freq","name":"1 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":-4},{"id":5011,"symbol":"mod2_freq","name":"2 Freq","section":"modosc","page":3,"kind":"int","min":-60,"max":67,"default":67},{"id":5012,"symbol":"mod1_gain","name":"1 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":127},{"id":5013,"symbol":"mod2_gain","name":"2 Gain","section":"modosc","page":3,"kind":"int","min":0,"max":127,"default":127},{"id":5014,"symbol":"mod1_wave","name":"1 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":5015,"symbol":"mod2_wave","name":"2 Wave","section":"modosc","page":3,"kind":"enum","min":0,"max":5,"default":0,"labels":["Sine","Triangle","Saw","Square","Noise","PWM"]},{"id":5016,"symbol":"trans_wave","name":"T Wave","section":"click","page":4,"kind":"enum","min":0,"max":13,"default":0,"labels":["Snap","Offset","Click","Click 2","Tick","Kick","Rim","Drop","Hat","Clap","Kick 2","Snare","Tom","Snap 2"]},{"id":5017,"symbol":"trans_volume","name":"T Vol","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":5018,"symbol":"trans_freq","name":"T Freq","section":"click","page":4,"kind":"int","min":0,"max":127,"default":0},{"id":5019,"symbol":"filter_freq","name":"Cutoff","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":104},{"id":5020,"symbol":"filter_reso","name":"Reso","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":5021,"symbol":"filter_type","name":"Flt Type","section":"filter","page":5,"kind":"enum","min":0,"max":7,"default":1,"labels":["Lowpass","Highpass","Bandpass","Unity BP","Notch","Peak","Lowpass 2","Off"]},{"id":5022,"symbol":"filter_drive","name":"Flt Drive","section":"filter","page":5,"kind":"int","min":0,"max":127,"default":0},{"id":5023,"symbol":"lfo_rate","name":"LFO Rate","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":5024,"symbol":"lfo_sync","name":"LFO Sync","section":"lfo","page":6,"kind":"enum","min":0,"max":11,"default":0,"labels":["Off","4/1","2/1","1/1","1/2","1/3","1/4","1/6","1/8","1/12","1/16","1/32"]},{"id":5025,"symbol":"lfo_amount","name":"LFO Amt","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":5026,"symbol":"lfo_wave","name":"LFO Wave","section":"lfo","page":6,"kind":"enum","min":0,"max":7,"default":0,"labels":["Sine","Triangle","Saw Up","Saw Down","Square","Random","Exp Up","Exp Down"]},{"id":5027,"symbol":"lfo_retrigger","name":"LFO Retrg","section":"lfo","page":6,"kind":"toggle","min":0,"max":1,"default":0,"labels":["Off","On"]},{"id":5028,"symbol":"lfo_offset","name":"LFO Phase","section":"lfo","page":6,"kind":"int","min":0,"max":127,"default":0},{"id":5029,"symbol":"lfo_target","name":"LFO Dest","section":"lfo","page":6,"kind":"enum","min":0,"max":33,"default":0,"labels":["Off","Osc Coarse","Osc Fine","Osc Wave","Osc PWM","Amp Attack","Amp Decay","Amp Slope","Velocity Dest","Velocity Amount","Velocity > Vol","Mod1 Freq","Mod2 Freq","Mod1 Gain","Mod2 Gain","Mod1 Wave","Mod2 Wave","Transient Wave","Transient Vol","Transient Freq","Filter Freq","Filter Reso","Filter Type","Filter Drive","LFO Rate","LFO Sync","LFO Amount","LFO Wave","LFO Retrigger","LFO Phase","Volume","Pan","Sample Rate","Drive"]},{"id":5030,"symbol":"volume","name":"Volume","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":5031,"symbol":"pan","name":"Pan","section":"mix","page":7,"kind":"int","min":-63,"max":64,"default":0},{"id":5032,"symbol":"decimation","name":"Decimate","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":127},{"id":5033,"symbol":"drive","name":"Drive","section":"mix","page":7,"kind":"int","min":0,"max":127,"default":63}]}]'), Ls = {
  global: hl,
  voices: gl
}, ye = { voice: 0, keyTrack: 1, gain: 2, tempo: 3 }, vl = Ls.global, pt = Ls.voices, kn = [...vl, ...pt.flatMap((e) => e.params)], Jt = new Map(kn.map((e) => [e.id, e])), yl = [
  ["osc", "Osc"],
  ["noise", "Noise"],
  ["pitch", "Pitch EG"],
  ["fm", "FM"],
  ["modosc", "Mod Osc"],
  ["click", "Click"],
  ["aeg", "Amp EG"],
  ["filter", "Filter"],
  ["lfo", "LFO"],
  ["velocity", "Velocity"],
  ["mix", "Mix"]
];
function Fn() {
  const e = {};
  for (const t of kn) e[t.id] = t.default;
  return e;
}
function an(e, t) {
  const i = Jt.get(e);
  return !i || !Number.isFinite(t) ? NaN : Math.min(i.max, Math.max(i.min, Math.round(t)));
}
function bl(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e, i = t && typeof t == "object" && "values" in t ? t.values : t;
  if (!i || typeof i != "object") throw new Error("LXR state must be an object of parameter values");
  const n = Fn();
  for (const [o, s] of Object.entries(i)) {
    const a = an(Number(o), Number(s));
    Number.isNaN(a) || (n[Number(o)] = a);
  }
  return n;
}
function po(e, t) {
  const i = {};
  for (const n of kn) {
    const o = e[n.id];
    o !== void 0 && o !== n.default && (i[String(n.id)] = o);
  }
  return { format: "lxr-browser", version: 1, ...t ? { name: t } : {}, values: i };
}
function ho(e, t) {
  if (e.labels && e.kind !== "int") return e.labels[t] ?? String(t);
  const i = e.min < 0 && t > 0 ? `+${t}` : String(t);
  return e.unit ? `${i} ${e.unit}` : i;
}
const xl = (e, t) => e.kind === "param" ? t.kind === "param" && e.id === t.id : t.kind === "algorithm" && e.voice === t.voice, Yt = Symbol("lxr-editor");
function wl(e) {
  const t = /* @__PURE__ */ Fi(Fn()), i = /* @__PURE__ */ Ze("Init"), n = /* @__PURE__ */ Ze(0), o = /* @__PURE__ */ Ze(null), s = /* @__PURE__ */ Ze(null), a = /* @__PURE__ */ new Map();
  let r = !1, l = 1, d = null;
  function f() {
    if (r = !1, !a.size) return;
    const m = [...a].map(([g, O]) => ({ id: g, value: O }));
    a.clear(), e.parameters(m, d ?? l++);
  }
  function p(m) {
    for (const [g, O] of Object.entries(m)) t[Number(g)] = O;
  }
  return {
    values: t,
    presetName: i,
    activity: n,
    history: o,
    hover: s,
    setHover(m, g = !1) {
      if (g) {
        s.value && m && xl(s.value, m) && (s.value = null);
        return;
      }
      s.value = m;
    },
    requestHistory: (m) => e.history(m),
    beginGesture() {
      f(), d = l++;
    },
    endGesture() {
      f(), d = null;
    },
    /** A user edit: stored and reported to the host (batched per task). */
    set(m, g) {
      const O = an(m, g);
      Number.isNaN(O) || t[m] === O || (t[m] = O, a.set(m, O), r || (r = !0, queueMicrotask(f)));
    },
    /** A user-chosen whole patch (preset, Init): replaces everything and reports it. */
    applyValues(m, g) {
      a.clear(), p(m), i.value = g, e.preset(po(t, g));
    },
    // Host-facing, silent.
    loadState(m) {
      p(bl(m));
      const g = typeof m == "string" ? JSON.parse(m) : m;
      i.value = g && typeof g.name == "string" ? g.name : "Untitled";
    },
    setParameters(m) {
      for (const { id: g, value: O } of m) {
        if (!Jt.has(g)) continue;
        const A = an(g, O);
        Number.isNaN(A) || (t[g] = A);
      }
    },
    getState() {
      return po(t, i.value);
    },
    getParameterValues() {
      const m = {};
      for (const [g, O] of Object.entries(t)) m[g] = O;
      return m;
    }
  };
}
const _l = { class: "lbl" }, kl = {
  key: 0,
  class: "seg"
}, Fl = ["aria-pressed", "onClick"], Ol = ["aria-label", "value"], Sl = ["value"], go = /* @__PURE__ */ Ai({
  __name: "Choice",
  props: {
    id: {},
    name: {}
  },
  setup(e) {
    const t = e, i = tt(Yt), n = oe(() => Jt.get(t.id)), o = oe(() => t.name ?? n.value.name), s = oe(() => n.value.labels ?? []), a = oe(() => s.value.length <= 3 && s.value.every((l) => l.length <= 8)), r = () => ({ kind: "param", id: t.id, name: o.value });
    return (l, d) => ($(), U("div", {
      class: "choice",
      onPointerenter: d[1] || (d[1] = (f) => R(i).setHover(r())),
      onPointerleave: d[2] || (d[2] = (f) => R(i).setHover(r(), !0)),
      onFocusin: d[3] || (d[3] = (f) => R(i).setHover(r()))
    }, [
      E("span", _l, le(o.value), 1),
      a.value ? ($(), U("span", kl, [
        ($(!0), U(ie, null, ut(s.value, (f, p) => ($(), U("button", {
          key: p,
          "aria-pressed": R(i).values[e.id] === p,
          onClick: (m) => R(i).set(e.id, p)
        }, le(f), 9, Fl))), 128))
      ])) : ($(), U("select", {
        key: 1,
        "aria-label": o.value,
        value: R(i).values[e.id],
        onChange: d[0] || (d[0] = (f) => R(i).set(e.id, Number(f.target.value)))
      }, [
        ($(!0), U(ie, null, ut(s.value, (f, p) => ($(), U("option", {
          key: p,
          value: p
        }, le(f), 9, Sl))), 128))
      ], 40, Ol))
    ], 32));
  }
}), Al = /* @__PURE__ */ JSON.parse(`{"kick":{"algorithm":"A pitched oscillator with a decaying pitch sweep, plus a second oscillator that either frequency-modulates it (with depth fading along the pitch envelope) or is mixed alongside it. An optional transient (a pitch snap, a phase offset or a short recorded click) is added, the mix passes through a resonant multimode filter, then an amp envelope, velocity, waveshaping drive and volume. Its defaults give a low sine with a strong downward sweep.","params":{"osc_coarse":"Main oscillator pitch in semitones; 0 is middle C (about 262 Hz) when played from C4, covering roughly 8 Hz to 12.5 kHz. Notes transpose it from C4.","osc_fine":"Fine tune of the main oscillator, about plus or minus half a semitone around Coarse.","osc_wave":"Main oscillator waveform: Sine, Triangle, Saw, Square, Noise (sample-and-hold noise pitched by Coarse, not affected by FM) or PWM (pulse set by the PWM knob).","osc_pwm":"Pulse width for the PWM waveform (made from two offset saws), on both the main and FM oscillators. Near 0 the pulse thins out to silence; 127 is close to square.","amp_attack":"Amp envelope rise time: 0 is instant, about 13 ms at 10, about 150 ms at 64, several seconds near the top. Its curve is the mirror of Slope.","amp_decay":"Amp envelope fall time: about 1.4 ms at 0, 0.5 s at 32, 1.5 s at 64, 4.5 s at 96. At 127 the sound never decays. Slope shapes the curve.","amp_slope":"Curve of the amp envelope. Around 64 the fade is linear; lower values drop fast with a long tail (snappy), higher values hold the level then fall away sharply (boxy, gated).","pitch_decay":"Pitch sweep fall time: about 1.4 ms at 0, 150 ms at 64, 450 ms at 96; at 127 it never falls. Also sets how fast FM depth fades.","pitch_slope":"Curve of the pitch sweep and FM fade. Low values drop fast then tail off; high values hold the pitch up longer. At 0 the sweep (and FM) disappears.","pitch_amount":"Depth of the pitch sweep at the start of each hit, on a square-law curve: up to 33x the set frequency (about 5 octaves) at 127, about 9x at 64.","velo_dest":"Chooses which parameter of this kick velocity modulates, by Velo Amt. The modulation is bipolar around the knob setting: hard hits push it up, soft hits pull it down.","velo_amount":"Depth of velocity modulation on Velo Dest. At full, a maximum-velocity hit adds up to the whole parameter range and a very soft hit subtracts it; velocity around 64 leaves it unchanged.","velo_volume":"When On, the hit's loudness follows velocity linearly. When Off every hit plays at the same level (velocity can still modulate Velo Dest).","fm_amount":"FM mode: modulation depth, growing with the square of the knob and fading along the pitch envelope. Mix mode: crossfade from main oscillator (0) to FM oscillator (127).","fm_freq":"Pitch of the second (FM) oscillator in semitones, same scale as Coarse (-60 is about 8 Hz). It follows played notes but has no pitch sweep or fine tune.","fm_wave":"Waveform of the second (FM) oscillator: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise) or PWM (shares the PWM knob).","fm_mode":"FM: the second oscillator frequency-modulates the main one, with depth fading along the pitch envelope. Mix: the two oscillators are simply added, balanced by FM Amt.","trans_wave":"Attack transient. Snap flicks the main oscillator's pitch upward; Offset shifts its start phase; the rest are short recorded clicks and hits (about 50 ms), mixed in before the filter and amp envelope.","trans_volume":"Transient amount: the recorded transient's level, or Snap's pitch-flick depth. For Offset it moves the main oscillator's start from its peak (0, clicky) to the zero crossing (127, soft).","trans_freq":"Playback speed of the recorded transients, from 0.25x at 0 to about 4x at 127 (normal speed near 25). For Snap it sets how quickly the pitch flick dies away; it does nothing for Offset.","filter_freq":"Filter cutoff on an exponential curve: about 150 Hz at 16, 1 kHz at 64, 5.6 kHz at 112, up to about 20 kHz. Filters the whole oscillator and transient mix before the amp envelope.","filter_reso":"Filter resonance. Rises with the knob, then from about 115 upward jumps to a very sharp, nearly self-oscillating peak. Except in Lowpass 2, resonance switches off with Cutoff at its very top.","filter_type":"Filter mode: Lowpass, Highpass, Bandpass, Unity BP (constant peak level), Notch, Peak, Lowpass 2 (a simpler alternative two-pole lowpass), or Off (bypassed). Filters the whole oscillator and transient mix before the amp envelope.","filter_drive":"Input gain into a soft saturator before the filter, about 0.4x at 0 to 6.4x at 127 (square-law), adding warmth and grit. Does nothing when the filter is Off.","lfo_rate":"Free-running LFO speed on a cubic curve: nearly stopped at 0, about 3.4 Hz at 32, 26 Hz at 64, up to 200 Hz. Ignored when LFO Sync is set to a division.","lfo_sync":"Locks the LFO to the host tempo. Off uses LFO Rate; otherwise one cycle per 4 bars (4/1), 2 bars, 1 bar (1/1), or 1/2, 1/3, 1/4, 1/6, 1/8, 1/12, 1/16, 1/32 of a bar.","lfo_amount":"LFO depth on LFO Dest. Bipolar: the target swings above and below its knob setting, up to the full parameter range at maximum, clipped at the ends.","lfo_wave":"LFO shape: Sine, Triangle, Saw Up, Saw Down, Square, Random (a new random level each cycle), Exp Up and Exp Down (cubic ramps).","lfo_retrigger":"When On, every hit of the kick restarts the LFO at the LFO Phase position. When Off the LFO runs freely.","lfo_offset":"Start position of the LFO cycle (0 to 127 covers the full cycle) used when Retrigger is On. Has no effect while Retrigger is Off.","lfo_target":"Chooses which parameter of this kick the LFO modulates. The value is updated every 64 samples (about 1.5 ms), so very fast rates step slightly.","volume":"Output level, linear from silent (0) to full (127).","pan":"Stereo position with an equal-power law, -63 hard left to 64 hard right. The position is captured at each hit, so changes take effect on the next hit.","decimation":"Reduces this voice's sample rate by sample-and-hold, adding aliasing and grit: 127 is the full rate, about 15.6 kHz at 96, 6.7 kHz at 64, 2.5 kHz at 32; at 0 the output freezes.","drive":"Waveshaping saturation after the amp envelope and before Volume. 0 is clean, the default 63 is moderate, 127 approaches hard clipping."}},"tom":{"algorithm":"A pitched oscillator with a decaying pitch sweep, plus a second oscillator that either frequency-modulates it (with depth fading along the pitch envelope) or is mixed alongside it. An optional transient (a pitch snap, a phase offset or a short recorded click) is added, the mix passes through a resonant multimode filter, then an amp envelope, velocity, waveshaping drive and volume. It is the same engine as the kick, with defaults tuned higher and a slower sweep.","params":{"osc_coarse":"Main oscillator pitch in semitones; 0 is middle C (about 262 Hz) when played from C4, covering roughly 8 Hz to 12.5 kHz. Notes transpose it from C4.","osc_fine":"Fine tune of the main oscillator, about plus or minus half a semitone around Coarse.","osc_wave":"Main oscillator waveform: Sine, Triangle, Saw, Square, Noise (sample-and-hold noise pitched by Coarse, not affected by FM) or PWM (pulse set by the PWM knob).","osc_pwm":"Pulse width for the PWM waveform (made from two offset saws), on both the main and FM oscillators. Near 0 the pulse thins out to silence; 127 is close to square.","amp_attack":"Amp envelope rise time: 0 is instant, about 13 ms at 10, about 150 ms at 64, several seconds near the top. Its curve is the mirror of Slope.","amp_decay":"Amp envelope fall time: about 1.4 ms at 0, 0.5 s at 32, 1.5 s at 64, 4.5 s at 96. At 127 the sound never decays. Slope shapes the curve.","amp_slope":"Curve of the amp envelope. Around 64 the fade is linear; lower values drop fast with a long tail (snappy), higher values hold the level then fall away sharply (boxy, gated).","pitch_decay":"Pitch sweep fall time: about 1.4 ms at 0, 150 ms at 64, 450 ms at 96; at 127 it never falls. Also sets how fast FM depth fades.","pitch_slope":"Curve of the pitch sweep and FM fade. Low values drop fast then tail off; high values hold the pitch up longer. At 0 the sweep (and FM) disappears.","pitch_amount":"Depth of the pitch sweep at the start of each hit, on a square-law curve: up to 33x the set frequency (about 5 octaves) at 127, about 9x at 64.","velo_dest":"Chooses which parameter of this tom velocity modulates, by Velo Amt. The modulation is bipolar around the knob setting: hard hits push it up, soft hits pull it down.","velo_amount":"Depth of velocity modulation on Velo Dest. At full, a maximum-velocity hit adds up to the whole parameter range and a very soft hit subtracts it; velocity around 64 leaves it unchanged.","velo_volume":"When On, the hit's loudness follows velocity linearly. When Off every hit plays at the same level (velocity can still modulate Velo Dest).","fm_amount":"FM mode: modulation depth, growing with the square of the knob and fading along the pitch envelope. Mix mode: crossfade from main oscillator (0) to FM oscillator (127).","fm_freq":"Pitch of the second (FM) oscillator in semitones, same scale as Coarse (-60 is about 8 Hz). It follows played notes but has no pitch sweep or fine tune.","fm_wave":"Waveform of the second (FM) oscillator: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise) or PWM (shares the PWM knob).","fm_mode":"FM: the second oscillator frequency-modulates the main one, with depth fading along the pitch envelope. Mix: the two oscillators are simply added, balanced by FM Amt.","trans_wave":"Attack transient. Snap flicks the main oscillator's pitch upward; Offset shifts its start phase; the rest are short recorded clicks and hits (about 50 ms), mixed in before the filter and amp envelope.","trans_volume":"Transient amount: the recorded transient's level, or Snap's pitch-flick depth. For Offset it moves the main oscillator's start from its peak (0, clicky) to the zero crossing (127, soft).","trans_freq":"Playback speed of the recorded transients, from 0.25x at 0 to about 4x at 127 (normal speed near 25). For Snap it sets how quickly the pitch flick dies away; it does nothing for Offset.","filter_freq":"Filter cutoff on an exponential curve: about 150 Hz at 16, 1 kHz at 64, 5.6 kHz at 112, up to about 20 kHz. Filters the whole oscillator and transient mix before the amp envelope.","filter_reso":"Filter resonance. Rises with the knob, then from about 115 upward jumps to a very sharp, nearly self-oscillating peak. Except in Lowpass 2, resonance switches off with Cutoff at its very top.","filter_type":"Filter mode: Lowpass, Highpass, Bandpass, Unity BP (constant peak level), Notch, Peak, Lowpass 2 (a simpler alternative two-pole lowpass), or Off (bypassed). Filters the whole oscillator and transient mix before the amp envelope.","filter_drive":"Input gain into a soft saturator before the filter, about 0.4x at 0 to 6.4x at 127 (square-law), adding warmth and grit. Does nothing when the filter is Off.","lfo_rate":"Free-running LFO speed on a cubic curve: nearly stopped at 0, about 3.4 Hz at 32, 26 Hz at 64, up to 200 Hz. Ignored when LFO Sync is set to a division.","lfo_sync":"Locks the LFO to the host tempo. Off uses LFO Rate; otherwise one cycle per 4 bars (4/1), 2 bars, 1 bar (1/1), or 1/2, 1/3, 1/4, 1/6, 1/8, 1/12, 1/16, 1/32 of a bar.","lfo_amount":"LFO depth on LFO Dest. Bipolar: the target swings above and below its knob setting, up to the full parameter range at maximum, clipped at the ends.","lfo_wave":"LFO shape: Sine, Triangle, Saw Up, Saw Down, Square, Random (a new random level each cycle), Exp Up and Exp Down (cubic ramps).","lfo_retrigger":"When On, every hit of the tom restarts the LFO at the LFO Phase position. When Off the LFO runs freely.","lfo_offset":"Start position of the LFO cycle (0 to 127 covers the full cycle) used when Retrigger is On. Has no effect while Retrigger is Off.","lfo_target":"Chooses which parameter of this tom the LFO modulates. The value is updated every 64 samples (about 1.5 ms), so very fast rates step slightly.","volume":"Output level, linear from silent (0) to full (127).","pan":"Stereo position with an equal-power law, -63 hard left to 64 hard right. The position is captured at each hit, so changes take effect on the next hit.","decimation":"Reduces this voice's sample rate by sample-and-hold, adding aliasing and grit: 127 is the full rate, about 15.6 kHz at 96, 6.7 kHz at 64, 2.5 kHz at 32; at 0 the output freezes.","drive":"Waveshaping saturation after the amp envelope and before Volume. 0 is clean, the default 63 is moderate, 127 approaches hard clipping."}},"snare":{"algorithm":"A tone oscillator with a decaying pitch sweep is crossfaded with sample-and-hold white noise at an adjustable rate; only the noise goes through the resonant multimode filter. An optional transient is added, then everything is shaped by an amp envelope that can repeat for flams and claps, velocity and volume, and finally a waveshaping drive.","params":{"osc_coarse":"Tone oscillator pitch in semitones; 0 is middle C (about 262 Hz) when played from C4. Notes transpose the tone; the noise does not follow notes.","osc_fine":"Fine tune of the tone oscillator, about plus or minus half a semitone around Coarse.","noise_freq":"Rate at which new random noise values are drawn, from 0 up to 22 kHz: high is bright hiss, low is grainy and dark. At 0 the noise stops.","noise_mix":"Balance between tone and noise: 0 is all tone oscillator, 127 is all noise, in between a linear crossfade.","osc_wave":"Tone oscillator waveform: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise) or PWM (pulse set by the PWM knob).","osc_pwm":"Pulse width when the tone waveform is PWM (made from two offset saws). Near 0 the pulse thins out to silence; 127 is close to square.","amp_attack":"Amp envelope rise time: 0 is instant, about 150 ms at 64, seconds near the top. When Repeat is above 0 there is no rise; Attack instead sets the length of each repeated burst.","amp_decay":"Amp envelope fall time for tone, noise and transient: about 1.4 ms at 0, 0.5 s at 32, 1.5 s at 64, 4.5 s at 96. At 127 it never decays.","amp_repeat":"Number of quick re-hits of the amp envelope before the main decay, for flams and claps; 0 is a single hit. Each burst lasts the Attack time.","amp_slope":"Curve of the amp envelope. Around 64 the fade is linear; lower values drop fast with a long tail (snappy), higher values hold the level then fall away sharply (boxy, gated).","pitch_decay":"Tone pitch sweep fall time: about 1.4 ms at 0, 150 ms at 64, 450 ms at 96; at 127 it never falls. The noise is not swept.","pitch_slope":"Curve of the tone's pitch sweep. Low values drop quickly then tail off; high values hold the pitch up longer before falling. At 0 the sweep is flattened to nothing.","pitch_amount":"Depth of the tone's pitch sweep at the start of each hit, on a square-law curve: up to 33x the set frequency (about 5 octaves) at 127, about 9x at 64.","velo_dest":"Chooses which parameter of this snare velocity modulates, by Velo Amt. The modulation is bipolar around the knob setting: hard hits push it up, soft hits pull it down.","velo_amount":"Depth of velocity modulation on Velo Dest. At full, a maximum-velocity hit adds up to the whole parameter range and a very soft hit subtracts it; velocity around 64 leaves it unchanged.","velo_volume":"When On, the hit's loudness follows velocity linearly. When Off every hit plays at the same level (velocity can still modulate Velo Dest).","trans_wave":"Attack transient. Snap flicks the tone oscillator's pitch upward; Offset shifts its start phase; the rest are short recorded clicks and hits (about 50 ms), added after the filter, under the amp envelope.","trans_volume":"Transient amount: the recorded transient's level, or Snap's pitch-flick depth. For Offset it moves the tone oscillator's start from its peak (0, clicky) to the zero crossing (127, soft).","trans_freq":"Playback speed of the recorded transients, from 0.25x at 0 to about 4x at 127 (normal speed near 25). For Snap it sets how quickly the pitch flick dies away; it does nothing for Offset.","filter_freq":"Filter cutoff on an exponential curve: about 150 Hz at 16, 1 kHz at 64, 5.6 kHz at 112, up to about 20 kHz. Filters the noise only; the tone and transient bypass it.","filter_reso":"Filter resonance. Rises with the knob, then from about 115 upward jumps to a very sharp, nearly self-oscillating peak. Except in Lowpass 2, resonance switches off with Cutoff at its very top.","filter_type":"Filter mode: Lowpass, Highpass, Bandpass, Unity BP (constant peak level), Notch, Peak, Lowpass 2 (a simpler alternative two-pole lowpass), or Off (bypassed). Filters the noise only; the tone and transient bypass it.","filter_drive":"Input gain into a soft saturator before the filter, about 0.4x at 0 to 6.4x at 127 (square-law), adding warmth and grit. Does nothing when the filter is Off.","lfo_rate":"Free-running LFO speed on a cubic curve: nearly stopped at 0, about 3.4 Hz at 32, 26 Hz at 64, up to 200 Hz. Ignored when LFO Sync is set to a division.","lfo_sync":"Locks the LFO to the host tempo. Off uses LFO Rate; otherwise one cycle per 4 bars (4/1), 2 bars, 1 bar (1/1), or 1/2, 1/3, 1/4, 1/6, 1/8, 1/12, 1/16, 1/32 of a bar.","lfo_amount":"LFO depth on LFO Dest. Bipolar: the target swings above and below its knob setting, up to the full parameter range at maximum, clipped at the ends.","lfo_wave":"LFO shape: Sine, Triangle, Saw Up, Saw Down, Square, Random (a new random level each cycle), Exp Up and Exp Down (cubic ramps).","lfo_retrigger":"When On, every hit of the snare restarts the LFO at the LFO Phase position. When Off the LFO runs freely.","lfo_offset":"Start position of the LFO cycle (0 to 127 covers the full cycle) used when Retrigger is On. Has no effect while Retrigger is Off.","lfo_target":"Chooses which parameter of this snare the LFO modulates. The value is updated every 64 samples (about 1.5 ms), so very fast rates step slightly.","volume":"Output level, linear from silent (0) to full (127). It sits before Drive, so lower Volume also drives the saturator less.","pan":"Stereo position with an equal-power law, -63 hard left to 64 hard right. The position is captured at each hit, so changes take effect on the next hit.","decimation":"Reduces this voice's sample rate by sample-and-hold, adding aliasing and grit: 127 is the full rate, about 15.6 kHz at 96, 6.7 kHz at 64, 2.5 kHz at 32; at 0 the output freezes.","drive":"Waveshaping saturation at the very end of the voice, after Volume. 0 is clean, the default 63 is moderate, 127 approaches hard clipping."}},"cymbal":{"algorithm":"Two modulator oscillators are summed and frequency-modulate a carrier oscillator, giving clangorous metallic spectra. The FM tone passes through a resonant multimode filter, an optional transient is added, and an amp envelope (with optional repeats), velocity and volume shape it before a final waveshaping drive.","params":{"osc_coarse":"Carrier oscillator pitch in semitones; 0 is middle C (about 262 Hz) when played from C4. Notes transpose the carrier and both modulators from C4.","osc_fine":"Fine tune of the carrier oscillator (the modulators are not affected), about plus or minus half a semitone around Coarse.","osc_wave":"Carrier waveform, the oscillator the two modulators frequency-modulate: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, which ignores FM) or PWM.","osc_pwm":"Pulse width shared by the carrier and both modulators whenever their wave is PWM. Near 0 the pulse thins out to silence; 127 is close to square.","amp_attack":"Amp envelope rise time: 0 is instant, about 150 ms at 64, seconds near the top. When Repeat is above 0 there is no rise; Attack instead sets the length of each repeated burst.","amp_decay":"Amp envelope fall time: about 1.4 ms at 0, 0.5 s at 32, 1.5 s at 64, 4.5 s at 96, around 9 s at 110. At 127 it never decays.","amp_repeat":"Number of quick re-hits of the amp envelope before the main decay, for flams and clap-like bursts; 0 is a single hit. Each burst lasts the Attack time.","amp_slope":"Curve of the amp envelope. Around 64 the fade is linear; lower values drop fast with a long tail (snappy), higher values hold the level then fall away sharply (boxy, gated).","velo_dest":"Chooses which parameter of this cymbal velocity modulates, by Velo Amt. The modulation is bipolar around the knob setting: hard hits push it up, soft hits pull it down.","velo_amount":"Depth of velocity modulation on Velo Dest. At full, a maximum-velocity hit adds up to the whole parameter range and a very soft hit subtracts it; velocity around 64 leaves it unchanged.","velo_volume":"When On, the hit's loudness follows velocity linearly. When Off every hit plays at the same level (velocity can still modulate Velo Dest).","mod1_freq":"Pitch of modulator 1 in semitones (same scale as Coarse, -60 is about 8 Hz); follows played notes. Its ratio to the carrier sets how metallic or noisy the tone is.","mod2_freq":"Pitch of modulator 2 in semitones (same scale as Coarse); follows played notes. Summed with modulator 1 to frequency-modulate the carrier.","mod1_gain":"Level of modulator 1, and so how strongly it frequency-modulates the carrier. 0 removes its contribution.","mod2_gain":"Level of modulator 2, and so how strongly it frequency-modulates the carrier. 0 removes its contribution.","mod1_wave":"Waveform of modulator 1: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, for noisy FM) or PWM.","mod2_wave":"Waveform of modulator 2: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, for noisy FM) or PWM.","trans_wave":"Attack transient. Snap flicks the carrier oscillator's pitch upward; Offset shifts its start phase; the rest are short recorded clicks and hits (about 50 ms), added after the filter, under the amp envelope.","trans_volume":"Transient amount: the recorded transient's level, or Snap's pitch-flick depth. For Offset it moves the carrier's start from its peak (0, clicky) to the zero crossing (127, soft).","trans_freq":"Playback speed of the recorded transients, from 0.25x at 0 to about 4x at 127 (normal speed near 25). For Snap it sets how quickly the pitch flick dies away; it does nothing for Offset.","filter_freq":"Filter cutoff on an exponential curve: about 150 Hz at 16, 1 kHz at 64, 5.6 kHz at 112, up to about 20 kHz. Filters the FM tone only; the transient bypasses it.","filter_reso":"Filter resonance. Rises with the knob, then from about 115 upward jumps to a very sharp, nearly self-oscillating peak. Except in Lowpass 2, resonance switches off with Cutoff at its very top.","filter_type":"Filter mode: Lowpass, Highpass, Bandpass, Unity BP (constant peak level), Notch, Peak, Lowpass 2 (a simpler alternative two-pole lowpass), or Off (bypassed). Filters the FM tone only; the transient bypasses it.","filter_drive":"Input gain into a soft saturator before the filter, about 0.4x at 0 to 6.4x at 127 (square-law), adding warmth and grit. Does nothing when the filter is Off.","lfo_rate":"Free-running LFO speed on a cubic curve: nearly stopped at 0, about 3.4 Hz at 32, 26 Hz at 64, up to 200 Hz. Ignored when LFO Sync is set to a division.","lfo_sync":"Locks the LFO to the host tempo. Off uses LFO Rate; otherwise one cycle per 4 bars (4/1), 2 bars, 1 bar (1/1), or 1/2, 1/3, 1/4, 1/6, 1/8, 1/12, 1/16, 1/32 of a bar.","lfo_amount":"LFO depth on LFO Dest. Bipolar: the target swings above and below its knob setting, up to the full parameter range at maximum, clipped at the ends.","lfo_wave":"LFO shape: Sine, Triangle, Saw Up, Saw Down, Square, Random (a new random level each cycle), Exp Up and Exp Down (cubic ramps).","lfo_retrigger":"When On, every hit of the cymbal restarts the LFO at the LFO Phase position. When Off the LFO runs freely.","lfo_offset":"Start position of the LFO cycle (0 to 127 covers the full cycle) used when Retrigger is On. Has no effect while Retrigger is Off.","lfo_target":"Chooses which parameter of this cymbal the LFO modulates. The value is updated every 64 samples (about 1.5 ms), so very fast rates step slightly.","volume":"Output level, linear from silent (0) to full (127). It sits before Drive, so lower Volume also drives the saturator less.","pan":"Stereo position with an equal-power law, -63 hard left to 64 hard right. The position is captured at each hit, so changes take effect on the next hit.","decimation":"Reduces this voice's sample rate by sample-and-hold, adding aliasing and grit: 127 is the full rate, about 15.6 kHz at 96, 6.7 kHz at 64, 2.5 kHz at 32; at 0 the output freezes.","drive":"Waveshaping saturation at the very end of the voice, after Volume. 0 is clean, the default 63 is moderate, 127 approaches hard clipping."}},"hihat":{"algorithm":"Two modulator oscillators are summed and frequency-modulate a carrier oscillator (at half the cymbal's output level), giving metallic, noisy spectra. The FM tone passes through a resonant multimode filter, an optional transient is added, and an amp envelope, velocity and volume shape it before a final waveshaping drive.","params":{"osc_coarse":"Carrier oscillator pitch in semitones; 0 is middle C (about 262 Hz) when played from C4. Notes transpose the carrier and both modulators from C4.","osc_fine":"Fine tune of the carrier oscillator (the modulators are not affected), about plus or minus half a semitone around Coarse.","osc_wave":"Carrier waveform, the oscillator the two modulators frequency-modulate: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, which ignores FM) or PWM.","osc_pwm":"Pulse width shared by the carrier and both modulators whenever their wave is PWM. Near 0 the pulse thins out to silence; 127 is close to square.","amp_attack":"Amp envelope rise time: 0 is instant, about 13 ms at 10, about 150 ms at 64, several seconds near the top. Its curve is the mirror of Slope.","amp_decay":"Amp envelope fall time (this plays the closed-hat trigger): about 1.4 ms at 0, 125 ms at 10, 0.5 s at 32, 1.5 s at 64. At 127 it never decays.","amp_slope":"Curve of the amp envelope. Around 64 the fade is linear; lower values drop fast with a long tail (snappy), higher values hold the level then fall away sharply (boxy, gated).","velo_dest":"Chooses which parameter of this hihat velocity modulates, by Velo Amt. The modulation is bipolar around the knob setting: hard hits push it up, soft hits pull it down.","velo_amount":"Depth of velocity modulation on Velo Dest. At full, a maximum-velocity hit adds up to the whole parameter range and a very soft hit subtracts it; velocity around 64 leaves it unchanged.","velo_volume":"When On, the hit's loudness follows velocity linearly. When Off every hit plays at the same level (velocity can still modulate Velo Dest).","mod1_freq":"Pitch of modulator 1 in semitones (same scale as Coarse, -60 is about 8 Hz); follows played notes. Its ratio to the carrier sets how metallic or noisy the tone is.","mod2_freq":"Pitch of modulator 2 in semitones (same scale as Coarse); follows played notes. Summed with modulator 1 to frequency-modulate the carrier.","mod1_gain":"Level of modulator 1, and so how strongly it frequency-modulates the carrier. 0 removes its contribution.","mod2_gain":"Level of modulator 2, and so how strongly it frequency-modulates the carrier. 0 removes its contribution.","mod1_wave":"Waveform of modulator 1: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, for noisy FM) or PWM.","mod2_wave":"Waveform of modulator 2: Sine, Triangle, Saw, Square, Noise (pitched sample-and-hold noise, for noisy FM) or PWM.","trans_wave":"Attack transient. Snap flicks the carrier oscillator's pitch upward; Offset shifts its start phase; the rest are short recorded clicks and hits (about 50 ms), added after the filter, under the amp envelope.","trans_volume":"Transient amount: the recorded transient's level, or Snap's pitch-flick depth. For Offset it moves the carrier's start from its peak (0, clicky) to the zero crossing (127, soft).","trans_freq":"Playback speed of the recorded transients, from 0.25x at 0 to about 4x at 127 (normal speed near 25). For Snap it sets how quickly the pitch flick dies away; it does nothing for Offset.","filter_freq":"Filter cutoff on an exponential curve: about 150 Hz at 16, 1 kHz at 64, 5.6 kHz at 112, up to about 20 kHz. Filters the FM tone only; the transient bypasses it.","filter_reso":"Filter resonance. Rises with the knob, then from about 115 upward jumps to a very sharp, nearly self-oscillating peak. Except in Lowpass 2, resonance switches off with Cutoff at its very top.","filter_type":"Filter mode: Lowpass, Highpass, Bandpass, Unity BP (constant peak level), Notch, Peak, Lowpass 2 (a simpler alternative two-pole lowpass), or Off (bypassed). Filters the FM tone only; the transient bypasses it.","filter_drive":"Input gain into a soft saturator before the filter, about 0.4x at 0 to 6.4x at 127 (square-law), adding warmth and grit. Does nothing when the filter is Off.","lfo_rate":"Free-running LFO speed on a cubic curve: nearly stopped at 0, about 3.4 Hz at 32, 26 Hz at 64, up to 200 Hz. Ignored when LFO Sync is set to a division.","lfo_sync":"Locks the LFO to the host tempo. Off uses LFO Rate; otherwise one cycle per 4 bars (4/1), 2 bars, 1 bar (1/1), or 1/2, 1/3, 1/4, 1/6, 1/8, 1/12, 1/16, 1/32 of a bar.","lfo_amount":"LFO depth on LFO Dest. Bipolar: the target swings above and below its knob setting, up to the full parameter range at maximum, clipped at the ends.","lfo_wave":"LFO shape: Sine, Triangle, Saw Up, Saw Down, Square, Random (a new random level each cycle), Exp Up and Exp Down (cubic ramps).","lfo_retrigger":"When On, every hit of the hihat restarts the LFO at the LFO Phase position. When Off the LFO runs freely.","lfo_offset":"Start position of the LFO cycle (0 to 127 covers the full cycle) used when Retrigger is On. Has no effect while Retrigger is Off.","lfo_target":"Chooses which parameter of this hihat the LFO modulates. The value is updated every 64 samples (about 1.5 ms), so very fast rates step slightly.","volume":"Output level, linear from silent (0) to full (127). It sits before Drive, so lower Volume also drives the saturator less.","pan":"Stereo position with an equal-power law, -63 hard left to 64 hard right. The position is captured at each hit, so changes take effect on the next hit.","decimation":"Reduces this voice's sample rate by sample-and-hold, adding aliasing and grit: 127 is the full rate, about 15.6 kHz at 96, 6.7 kHz at 64, 2.5 kHz at 32; at 0 the output freezes.","drive":"Waveshaping saturation at the very end of the voice, after Volume. 0 is clean, the default 63 is moderate, 127 approaches hard clipping."}}}`), Ml = {
  voices: Al
}, vo = Ml.voices, yo = {
  [ye.voice]: "Which drum voice this instrument plays. Each voice keeps its own settings, so you can switch back and forth without losing a sound.",
  [ye.keyTrack]: "On: the played note transposes the voice around C4, so a piano roll can play it melodically. Off: every note plays the voice at its set pitch.",
  [ye.gain]: "Output level after the voice, in dB. A mixing control: presets do not change it.",
  [ye.tempo]: "Tempo for tempo-synced LFO rates (LFO Sync). Hosts usually set this to the transport tempo."
};
function Tl(e) {
  var n, o;
  if (e.kind === "algorithm") {
    const s = pt[e.voice];
    return s ? { title: s.name, text: ((n = vo[s.id]) == null ? void 0 : n.algorithm) ?? "" } : null;
  }
  if (e.id in yo) return { title: e.name, text: yo[e.id] };
  const t = Jt.get(e.id), i = pt[Math.floor(e.id / 1e3) - 1];
  return !t || !i ? null : { title: e.name, text: ((o = vo[i.id]) == null ? void 0 : o.params[t.symbol]) ?? "" };
}
const Pl = {
  class: "info",
  "aria-live": "polite"
}, Cl = {
  key: 1,
  class: "hint"
}, Ll = /* @__PURE__ */ Ai({
  __name: "InfoBox",
  props: {
    placeholder: {}
  },
  setup(e) {
    const t = tt(Yt), i = oe(() => t.hover.value ? Tl(t.hover.value) : null);
    return (n, o) => ($(), U("div", Pl, [
      i.value ? ($(), U(ie, { key: 0 }, [
        E("b", null, le(i.value.title), 1),
        Ss(" " + le(i.value.text), 1)
      ], 64)) : ($(), U("span", Cl, le(e.placeholder), 1))
    ]));
  }
}), Rl = 200, Dl = 10;
function El(e, t, i) {
  if (e.button !== 0) return;
  e.preventDefault();
  const n = e.currentTarget;
  try {
    n == null || n.setPointerCapture(e.pointerId);
  } catch {
  }
  let o = e.clientY, s = 0;
  const a = (l) => {
    if (l.pointerId !== e.pointerId) return;
    const d = o - l.clientY;
    o = l.clientY, s += (l.shiftKey ? d / Dl : d) / Rl, t(s);
  }, r = (l) => {
    if (!(l instanceof PointerEvent && l.pointerId !== e.pointerId)) {
      window.removeEventListener("pointermove", a, !0), window.removeEventListener("pointerup", r, !0), window.removeEventListener("pointercancel", r, !0), window.removeEventListener("blur", r);
      try {
        n != null && n.hasPointerCapture(e.pointerId) && n.releasePointerCapture(e.pointerId);
      } catch {
      }
      i == null || i();
    }
  };
  window.addEventListener("pointermove", a, !0), window.addEventListener("pointerup", r, !0), window.addEventListener("pointercancel", r, !0), window.addEventListener("blur", r);
}
const yt = -135, ji = 135;
function vi(e, t, i, n) {
  const o = (n - 90) * Math.PI / 180;
  return [e + i * Math.cos(o), t + i * Math.sin(o)];
}
function bo(e, t, i, n, o) {
  o < n && ([n, o] = [o, n]), o - n < 0.5 && (o = n + 0.5);
  const [s, a] = vi(e, t, i, n), [r, l] = vi(e, t, i, o);
  return `M${s.toFixed(2)} ${a.toFixed(2)}A${i} ${i} 0 ${o - n > 180 ? 1 : 0} 1 ${r.toFixed(2)} ${l.toFixed(2)}`;
}
const Hl = ["width", "height", "viewBox", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"], ql = ["stroke-width", "d"], Vl = ["stroke-width", "d"], Wl = ["cx", "cy", "r"], Nl = ["x1", "y1", "x2", "y2"], Il = { class: "kname" }, $l = ["aria-label", "onKeydown"], xo = /* @__PURE__ */ Ai({
  __name: "Knob",
  props: {
    id: {},
    name: {},
    size: {}
  },
  setup(e) {
    const t = e, i = tt(Yt), n = oe(() => Jt.get(t.id)), o = oe(() => t.name ?? n.value.name), s = oe(() => i.values[t.id]), a = (P) => (P - n.value.min) / (n.value.max - n.value.min), r = (P) => n.value.min + (n.value.max - n.value.min) * Math.min(1, Math.max(0, P)), l = oe(() => t.size === "big" ? 46 : t.size === "small" ? 26 : 32), d = oe(() => l.value + 8), f = oe(() => t.size === "big" ? 4 : 3), p = oe(() => yt + Math.min(1, Math.max(0, a(s.value))) * (ji - yt)), m = oe(() => {
      const P = d.value / 2, q = l.value / 2, ee = f.value, ze = n.value.min < 0 && n.value.max > 0 ? yt + a(0) * (ji - yt) : yt, [ot, ht] = vi(P, P, q * 0.55, p.value), [gt, Ot] = vi(P, P, q - ee, p.value);
      return { c: P, r: q, w: ee, track: bo(P, P, q, yt, ji), value: bo(P, P, q, ze, p.value), ptr: { x1: ot, y1: ht, x2: gt, y2: Ot } };
    }), g = () => ({ kind: "param", id: t.id, name: o.value }), O = /* @__PURE__ */ Ze(!1);
    function A(P) {
      if (P.button !== 0) return;
      if (P.altKey) {
        i.set(t.id, n.value.default);
        return;
      }
      const q = a(s.value);
      O.value = !0, i.beginGesture();
      const ee = P.currentTarget;
      El(P, (Pe) => i.set(t.id, r(q + Pe)), () => {
        var Pe;
        O.value = !1, (Pe = ee.closest(".knob")) != null && Pe.matches(":hover") || i.setHover(g(), !0), i.endGesture();
      });
    }
    function Y(P) {
      const q = P.key === "PageUp" || P.key === "PageDown", ee = P.key === "ArrowUp" || P.key === "ArrowRight" || P.key === "PageUp" ? 1 : P.key === "ArrowDown" || P.key === "ArrowLeft" || P.key === "PageDown" ? -1 : 0;
      if (ee) i.set(t.id, s.value + ee * (q ? 10 : 1));
      else if (P.key === "Home") i.set(t.id, n.value.min);
      else if (P.key === "End") i.set(t.id, n.value.max);
      else if (P.key === "Delete" || P.key === "Backspace") i.set(t.id, n.value.default);
      else if (P.key === "Enter") T();
      else return;
      P.preventDefault();
    }
    const I = /* @__PURE__ */ Ze(!1), H = /* @__PURE__ */ Ze(""), N = /* @__PURE__ */ Ze();
    async function T() {
      var P, q;
      H.value = String(s.value), I.value = !0, await Xo(), (P = N.value) == null || P.focus(), (q = N.value) == null || q.select();
    }
    function Q() {
      if (!I.value) return;
      I.value = !1;
      const P = Number.parseFloat(H.value);
      Number.isFinite(P) && i.set(t.id, P);
    }
    return (P, q) => ($(), U("div", {
      class: _t(["knob", { big: e.size === "big", dragging: O.value }]),
      onPointerenter: q[2] || (q[2] = (ee) => R(i).setHover(g())),
      onPointerleave: q[3] || (q[3] = (ee) => !O.value && R(i).setHover(g(), !0)),
      onFocusin: q[4] || (q[4] = (ee) => R(i).setHover(g()))
    }, [
      ($(), U("svg", {
        class: "dial",
        width: d.value,
        height: d.value,
        viewBox: `0 0 ${d.value} ${d.value}`,
        tabindex: "0",
        role: "slider",
        "aria-label": o.value,
        "aria-valuemin": n.value.min,
        "aria-valuemax": n.value.max,
        "aria-valuenow": s.value,
        "aria-valuetext": R(ho)(n.value, s.value),
        onPointerdown: A,
        onDblclick: T,
        onKeydown: Y
      }, [
        E("path", {
          class: "trk",
          "stroke-width": m.value.w,
          d: m.value.track
        }, null, 8, ql),
        E("path", {
          class: "val",
          "stroke-width": m.value.w,
          d: m.value.value
        }, null, 8, Vl),
        E("circle", {
          class: "cap",
          cx: m.value.c,
          cy: m.value.c,
          r: m.value.r - m.value.w - 2
        }, null, 8, Wl),
        E("line", {
          class: "ptr",
          x1: m.value.ptr.x1,
          y1: m.value.ptr.y1,
          x2: m.value.ptr.x2,
          y2: m.value.ptr.y2
        }, null, 8, Nl)
      ], 40, Hl)),
      E("div", Il, le(o.value), 1),
      I.value ? Ma(($(), U("input", {
        key: 0,
        ref_key: "input",
        ref: N,
        "onUpdate:modelValue": q[0] || (q[0] = (ee) => H.value = ee),
        class: "kval kedit",
        "aria-label": `${o.value} value`,
        onKeydown: [
          fo(uo(Q, ["prevent"]), ["enter"]),
          q[1] || (q[1] = fo(uo((ee) => I.value = !1, ["prevent"]), ["escape"]))
        ],
        onBlur: Q
      }, null, 40, $l)), [
        [sl, H.value]
      ]) : ($(), U("div", {
        key: 1,
        class: "kval",
        onDblclick: T
      }, le(R(ho)(n.value, s.value)), 33))
    ], 34));
  }
}), zl = /* @__PURE__ */ JSON.parse('[{"voice":0,"name":"808 Long Boom","category":"808","tags":["long","boomy","clean"],"values":{"1000":-31,"1002":0,"1005":58,"1006":55,"1007":22,"1008":30,"1009":40}},{"voice":0,"name":"808 Short Thump","category":"808","tags":["short","punchy","clean"],"values":{"1000":-29,"1005":30,"1006":46,"1007":18,"1009":45,"1017":2,"1018":40,"1019":90}},{"voice":0,"name":"909 Hard","category":"909","tags":["punchy","bright","dirty"],"values":{"1000":-26,"1002":1,"1005":30,"1007":20,"1009":85,"1017":3,"1018":110,"1019":60,"1023":50,"1034":100}},{"voice":0,"name":"909 Punch","category":"909","tags":["punchy","short"],"values":{"1000":-27,"1002":1,"1005":26,"1006":40,"1007":16,"1008":20,"1009":75,"1017":2,"1018":90,"1019":70,"1034":85}},{"voice":0,"name":"Acoustic Felt","category":"Acoustic","tags":["short","soft","dark"],"values":{"1000":-24,"1005":20,"1006":35,"1007":12,"1009":25,"1017":5,"1018":80,"1019":100,"1020":70,"1021":10}},{"voice":0,"name":"Acoustic Room","category":"Acoustic","tags":["long","soft"],"values":{"1000":-25,"1005":38,"1007":14,"1009":30,"1013":15,"1015":4,"1016":1,"1017":10,"1018":70,"1019":90,"1020":95}},{"voice":0,"name":"Crunch","category":"Lo-Fi","tags":["lo-fi","dirty","short"],"values":{"1000":-27,"1005":25,"1007":16,"1009":60,"1033":75,"1034":90}},{"voice":0,"name":"Driven 808","category":"Distorted","tags":["long","dirty","boomy"],"values":{"1000":-31,"1005":55,"1006":55,"1007":22,"1009":40,"1020":90,"1023":70,"1031":110,"1034":120}},{"voice":0,"name":"Dusty","category":"Lo-Fi","tags":["lo-fi","dark","soft"],"values":{"1000":-28,"1005":30,"1007":15,"1009":35,"1020":60,"1033":95}},{"voice":0,"name":"FM Metal Kick","category":"FM","tags":["metallic","bright"],"values":{"1000":-26,"1005":25,"1007":15,"1009":55,"1013":80,"1014":7,"1015":3}},{"voice":0,"name":"FM Thump","category":"FM","tags":["punchy","pitched"],"values":{"1000":-27,"1005":28,"1007":18,"1009":50,"1013":45,"1014":-10}},{"voice":0,"name":"Gabber","category":"Distorted","tags":["dirty","punchy"],"values":{"1000":-24,"1002":3,"1005":35,"1007":22,"1009":90,"1020":75,"1023":110,"1031":105,"1034":127}},{"voice":0,"name":"Kick Herm 01 Key Locked","category":"909","tags":["punchy","short","clean"],"values":{"1000":-27,"1002":0,"1004":0,"1005":24,"1006":25,"1007":16,"1008":25,"1009":60,"1017":2,"1018":55,"1019":70,"1034":0}},{"voice":0,"name":"Kick Herm 02 FM Hard","category":"FM","tags":["punchy","short","bright"],"values":{"1000":-27,"1002":0,"1004":0,"1005":17,"1006":30,"1007":11,"1008":25,"1009":65,"1013":95,"1014":10,"1017":2,"1018":60,"1019":75,"1034":0}},{"voice":0,"name":"Kick Herm 03 Click Forward","category":"909","tags":["short","punchy","clean"],"values":{"1000":-28,"1002":0,"1004":0,"1005":14,"1006":20,"1007":10,"1008":25,"1009":70,"1017":0,"1018":90,"1019":85,"1034":0}},{"voice":0,"name":"Kick Herm 04 Sub Drop","category":"Sub","tags":["boomy","long","clean"],"values":{"1000":-31,"1002":0,"1004":0,"1005":60,"1006":60,"1007":38,"1008":20,"1009":100,"1017":2,"1018":35,"1019":60,"1034":0}},{"voice":0,"name":"Kick Herm 05 Light Drive","category":"Distorted","tags":["soft","dirty"],"values":{"1000":-27,"1002":0,"1004":0,"1005":26,"1006":25,"1007":16,"1008":25,"1009":60,"1017":2,"1018":55,"1019":70,"1020":90,"1023":40,"1034":30}},{"voice":0,"name":"Laser Zap","category":"FX","tags":["pitched","bright"],"values":{"1000":-12,"1005":40,"1007":45,"1008":60,"1009":127}},{"voice":0,"name":"Maquina Kick 01 Punch","category":"909","tags":["punchy","clean"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":20,"1008":25,"1009":60,"1017":2,"1018":50}},{"voice":0,"name":"Maquina Kick 02 Rumble","category":"Sub","tags":["long","boomy"],"values":{"1000":-32,"1002":0,"1004":0,"1005":66,"1006":60,"1007":30,"1008":20,"1009":30,"1017":2,"1018":30}},{"voice":0,"name":"Maquina Kick 03 Driven","category":"Distorted","tags":["dirty","punchy"],"values":{"1000":-24,"1002":3,"1004":0,"1005":30,"1006":20,"1007":20,"1009":90,"1020":75,"1023":110,"1031":105,"1034":70}},{"voice":0,"name":"Recipe 808 Boom","category":"808","tags":["long","boomy","clean"],"values":{"1000":-30,"1002":0,"1004":0,"1005":58,"1006":25,"1007":25,"1008":25,"1009":35,"1017":2,"1018":25}},{"voice":0,"name":"Recipe FM Attack","category":"FM","tags":["punchy","bright"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":25,"1008":25,"1009":45,"1013":45,"1014":10,"1015":0,"1016":0}},{"voice":0,"name":"Recipe Kick","category":"909","tags":["punchy","clean"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":25,"1008":25,"1009":45,"1017":2,"1018":55}},{"voice":0,"name":"Recipe Peak Click","category":"909","tags":["punchy","bright"],"values":{"1000":-28,"1002":0,"1004":0,"1005":25,"1006":25,"1007":25,"1008":25,"1009":45,"1017":2,"1018":80,"1020":100,"1021":70,"1022":5}},{"voice":0,"name":"Recipe Soft Kick","category":"Acoustic","tags":["soft"],"values":{"1000":-27,"1002":0,"1004":7,"1005":28,"1006":25,"1007":22,"1008":25,"1009":30}},{"voice":0,"name":"SOS 808","category":"808","tags":["long","boomy"],"values":{"1000":-31,"1002":0,"1004":0,"1005":65,"1006":20,"1007":70,"1008":40,"1009":3,"1010":10,"1011":10,"1012":1,"1017":2,"1018":20}},{"voice":0,"name":"SOS 909","category":"909","tags":["punchy"],"values":{"1000":-28,"1002":0,"1004":0,"1005":30,"1006":30,"1007":35,"1008":30,"1009":50,"1010":10,"1011":40,"1012":1,"1017":2,"1018":70}},{"voice":0,"name":"Sub Drop","category":"Sub","tags":["long","boomy","clean"],"values":{"1000":-35,"1005":66,"1006":65,"1007":35,"1009":20}},{"voice":0,"name":"Sub Pulse","category":"Sub","tags":["short","boomy"],"values":{"1000":-32,"1005":40,"1007":15,"1009":30,"1020":60}},{"voice":0,"name":"Wobble","category":"FX","tags":["modulated","long"],"values":{"1000":-29,"1005":55,"1006":55,"1024":90,"1026":40,"1027":0,"1028":1,"1030":1}},{"voice":1,"name":"808 Tom High","category":"808","tags":["pitched","clean","short"],"values":{"2000":-10,"2005":30,"2007":20,"2009":35}},{"voice":1,"name":"808 Tom Low","category":"808","tags":["long","boomy","clean"],"values":{"2000":-22,"2005":40,"2007":25,"2009":35}},{"voice":1,"name":"808 Tom Mid","category":"808","tags":["pitched","clean"],"values":{"2000":-16,"2005":35,"2007":22,"2009":35}},{"voice":1,"name":"909 Tom","category":"909","tags":["punchy"],"values":{"2000":-15,"2002":1,"2005":30,"2007":18,"2009":60,"2013":15,"2015":4,"2016":1,"2017":2,"2018":60,"2019":60}},{"voice":1,"name":"Bongo","category":"Perc","tags":["short","bright"],"values":{"2000":0,"2005":12,"2007":6,"2009":25,"2017":3,"2018":60}},{"voice":1,"name":"Conga","category":"Perc","tags":["short","pitched"],"values":{"2000":-7,"2005":18,"2007":8,"2009":30,"2017":0,"2018":70}},{"voice":1,"name":"Cowbell","category":"Perc","tags":["metallic","pitched"],"values":{"2000":5,"2002":3,"2005":22,"2013":64,"2014":13,"2015":3,"2016":1,"2020":95,"2021":40,"2022":2}},{"voice":1,"name":"Floor Tom","category":"Acoustic","tags":["long","dark"],"values":{"2000":-20,"2002":1,"2005":42,"2007":30,"2009":20,"2013":12,"2015":4,"2016":1,"2017":12,"2018":90,"2019":100,"2020":85}},{"voice":1,"name":"FM Bell Tom","category":"FM","tags":["metallic","pitched","long"],"values":{"2000":-5,"2005":45,"2006":55,"2013":60,"2014":7}},{"voice":1,"name":"Maquina Tom 01 Low","category":"808","tags":["long","boomy","dark"],"values":{"2000":-22,"2005":40,"2006":30,"2007":25,"2009":35}},{"voice":1,"name":"Rack Tom","category":"Acoustic","tags":["punchy"],"values":{"2000":-13,"2002":1,"2005":32,"2007":22,"2009":25,"2013":10,"2015":4,"2016":1,"2017":12,"2018":80,"2019":80}},{"voice":1,"name":"Recipe 808 Cowbell","category":"Perc","tags":["metallic","pitched"],"values":{"2000":11,"2002":3,"2004":0,"2005":35,"2006":3,"2009":0,"2013":63,"2014":18,"2015":3,"2016":1,"2020":92,"2021":70,"2022":2}},{"voice":1,"name":"Siren Drop","category":"FX","tags":["modulated","long"],"values":{"2000":-8,"2005":50,"2007":60,"2009":127,"2024":100,"2026":30,"2030":2}},{"voice":1,"name":"SOS Claves","category":"Perc","tags":["short","pitched","clean"],"values":{"2000":40,"2002":1,"2004":0,"2005":9,"2006":12,"2009":0,"2020":100,"2021":0,"2022":2}},{"voice":1,"name":"SOS Cowbell","category":"Perc","tags":["metallic","pitched"],"values":{"2000":13,"2001":60,"2002":3,"2004":0,"2005":45,"2006":3,"2009":0,"2013":70,"2014":20,"2015":3,"2016":1,"2020":80,"2021":30,"2022":2}},{"voice":1,"name":"SOS FM Shell","category":"FM","tags":["short","dirty"],"values":{"2000":-5,"2002":5,"2003":32,"2004":0,"2005":22,"2006":15,"2009":0,"2013":55,"2014":-38,"2015":0,"2016":0}},{"voice":1,"name":"Wood Block","category":"Perc","tags":["short","bright","pitched"],"values":{"2000":12,"2002":1,"2005":6,"2017":4,"2018":60}},{"voice":2,"name":"808 Snappy","category":"808","tags":["bright","short"],"values":{"3000":-6,"3002":127,"3003":95,"3007":16,"3019":40,"3021":1}},{"voice":2,"name":"808 Snare","category":"808","tags":["short","clean"],"values":{"3000":-6,"3002":110,"3003":70,"3004":0,"3007":14,"3009":20,"3010":10,"3012":50}},{"voice":2,"name":"909 Fat","category":"909","tags":["long","punchy"],"values":{"3000":-5,"3002":115,"3003":80,"3004":1,"3007":20,"3010":10,"3012":55,"3019":105,"3033":80}},{"voice":2,"name":"909 Snare","category":"909","tags":["punchy","bright"],"values":{"3000":-4,"3002":120,"3003":85,"3004":1,"3007":13,"3010":9,"3012":60,"3016":0,"3017":80,"3033":85}},{"voice":2,"name":"Acoustic Snare","category":"Acoustic","tags":["punchy"],"values":{"3000":-8,"3002":100,"3003":75,"3004":1,"3007":18,"3010":8,"3012":40,"3016":11,"3017":100,"3018":100,"3019":110}},{"voice":2,"name":"Brush","category":"Acoustic","tags":["soft","noisy","dark"],"values":{"3002":80,"3003":120,"3006":8,"3007":20,"3019":85,"3030":110}},{"voice":2,"name":"Clap Tight","category":"Clap","tags":["noisy","short"],"values":{"3002":105,"3003":127,"3006":4,"3007":10,"3008":3,"3016":9,"3017":90,"3019":100,"3020":15,"3021":2}},{"voice":2,"name":"Clap","category":"Clap","tags":["noisy"],"values":{"3002":100,"3003":127,"3006":7,"3007":18,"3008":4,"3016":9,"3017":100,"3019":95,"3020":20,"3021":2}},{"voice":2,"name":"Lo-Fi Snare","category":"Lo-Fi","tags":["lo-fi","dirty"],"values":{"3000":-6,"3003":80,"3007":15,"3010":10,"3012":50,"3032":80,"3033":100}},{"voice":2,"name":"Maquina Snare 01 Dry","category":"909","tags":["short","clean","bright"],"values":{"3000":-4,"3002":120,"3003":90,"3004":1,"3006":0,"3007":10,"3009":20,"3010":8,"3012":40,"3016":0,"3017":70,"3033":60}},{"voice":2,"name":"Maquina Snare 02 Room","category":"Acoustic","tags":["long","soft"],"values":{"3000":-6,"3002":127,"3003":100,"3004":0,"3006":0,"3007":45,"3009":7,"3010":15,"3011":20,"3012":25,"3019":72,"3020":40,"3021":1}},{"voice":2,"name":"Maquina Snare 03 Zap","category":"FX","tags":["pitched","bright","noisy"],"values":{"3000":0,"3003":50,"3004":1,"3006":0,"3007":14,"3010":28,"3012":127}},{"voice":2,"name":"Noise Burst","category":"Noise","tags":["noisy","bright","short"],"values":{"3003":127,"3007":15,"3019":60,"3021":1}},{"voice":2,"name":"Noise Tail","category":"Noise","tags":["noisy","long"],"values":{"3002":110,"3003":127,"3007":30,"3009":40,"3019":100}},{"voice":2,"name":"Recipe Clap","category":"Clap","tags":["noisy"],"values":{"3002":127,"3003":127,"3004":4,"3006":6,"3007":22,"3008":4,"3009":6,"3012":0,"3019":70,"3020":100,"3021":2}},{"voice":2,"name":"Recipe Dry Snare","category":"909","tags":["short","punchy"],"values":{"3000":-7,"3002":127,"3003":100,"3004":0,"3006":0,"3007":24,"3009":40,"3010":15,"3011":20,"3012":25,"3019":72,"3020":40,"3021":1}},{"voice":2,"name":"Recipe Robot Zap","category":"FX","tags":["pitched"],"values":{"3000":0,"3003":0,"3004":0,"3006":0,"3007":30,"3009":20,"3010":30,"3011":20,"3012":110}},{"voice":2,"name":"Recipe Room Snare","category":"Acoustic","tags":["long"],"values":{"3000":-7,"3002":127,"3003":100,"3004":0,"3006":0,"3007":50,"3009":7,"3010":15,"3011":20,"3012":25,"3019":72,"3020":40,"3021":1}},{"voice":2,"name":"Rim Click","category":"Rim","tags":["short","clean"],"values":{"3000":12,"3003":10,"3007":3,"3016":4,"3017":90}},{"voice":2,"name":"Rim Shot","category":"Rim","tags":["short","bright"],"values":{"3000":5,"3003":20,"3004":1,"3007":5,"3010":4,"3012":40,"3016":6,"3017":100,"3019":100,"3020":30,"3021":2}},{"voice":2,"name":"SOS Snare","category":"Acoustic","tags":["punchy","clean"],"values":{"3000":-7,"3001":10,"3002":127,"3003":95,"3004":1,"3006":0,"3007":35,"3009":15,"3010":10,"3011":20,"3012":8,"3013":20,"3014":40,"3019":95,"3020":45,"3021":2}},{"voice":2,"name":"Zap Snare","category":"FX","tags":["pitched","bright"],"values":{"3000":0,"3003":50,"3007":16,"3010":30,"3012":127}},{"voice":3,"name":"Acoustic Crash","category":"Acoustic","tags":["bright","metallic"],"values":{"4000":30,"4002":3,"4005":62,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4017":8,"4018":70,"4020":70}},{"voice":3,"name":"Analog Crash","category":"Analog","tags":["bright","metallic"],"values":{"4000":40,"4002":3,"4005":60,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4020":70}},{"voice":3,"name":"Analog Ride","category":"Analog","tags":["metallic"],"values":{"4000":30,"4002":3,"4005":50,"4007":30,"4011":17,"4012":31,"4013":60,"4014":60,"4015":3,"4016":3,"4020":85}},{"voice":3,"name":"China","category":"Acoustic","tags":["dirty","metallic"],"values":{"4000":40,"4002":3,"4005":50,"4007":30,"4011":47,"4012":23,"4013":110,"4014":90,"4015":3,"4016":3,"4020":95,"4021":40,"4022":5,"4034":110}},{"voice":3,"name":"Gong","category":"Metallic","tags":["dark","long","metallic"],"values":{"4000":-5,"4002":0,"4005":65,"4007":30,"4011":2,"4012":9,"4013":80,"4014":60,"4015":0,"4016":0,"4020":90,"4022":0}},{"voice":3,"name":"Lo-Fi Crash","category":"Lo-Fi","tags":["lo-fi","metallic"],"values":{"4000":40,"4002":3,"4005":55,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4020":70,"4033":70}},{"voice":3,"name":"Maquina Cymbal 01 Ride","category":"Metallic","tags":["metallic","long","dark"],"values":{"4000":30,"4002":3,"4004":0,"4005":55,"4007":8,"4011":17,"4012":31,"4013":60,"4014":60,"4015":3,"4016":3,"4020":110,"4021":80,"4022":2}},{"voice":3,"name":"Recipe Bell","category":"FX","tags":["long","metallic","pitched"],"values":{"4000":20,"4002":0,"4004":0,"4005":70,"4007":10,"4011":27,"4012":41,"4013":70,"4014":40,"4015":0,"4016":0,"4020":95,"4021":60,"4022":2,"4033":90}},{"voice":3,"name":"Recipe Ride","category":"Metallic","tags":["long","metallic","modulated"],"values":{"4000":50,"4002":3,"4004":0,"4005":80,"4007":5,"4011":40,"4012":58,"4013":120,"4014":120,"4015":3,"4016":3,"4020":115,"4021":100,"4022":2,"4024":12,"4026":20,"4027":0,"4030":21,"4031":90}},{"voice":3,"name":"Reverse Swell","category":"FX","tags":["modulated","metallic"],"values":{"4000":40,"4002":3,"4004":90,"4005":40,"4007":30,"4011":10,"4012":23,"4013":100,"4014":100,"4015":3,"4016":3,"4020":60,"4024":70,"4026":30,"4030":21}},{"voice":3,"name":"Ride Bell","category":"Metallic","tags":["metallic","pitched"],"values":{"4000":24,"4002":3,"4005":40,"4007":30,"4011":31,"4012":17,"4013":50,"4014":30,"4015":0,"4016":0,"4020":100,"4021":30,"4022":2}},{"voice":3,"name":"Sizzle Crash","category":"Noise","tags":["bright","noisy","metallic"],"values":{"4000":40,"4002":3,"4005":60,"4007":30,"4011":10,"4012":23,"4013":100,"4014":40,"4015":3,"4016":4,"4020":75}},{"voice":3,"name":"SOS 808 Cymbal","category":"Analog","tags":["long","metallic"],"values":{"4000":12,"4002":3,"4004":0,"4005":85,"4007":8,"4011":19,"4012":6,"4013":110,"4014":110,"4015":3,"4016":3,"4020":110,"4021":30,"4022":2,"4031":95}},{"voice":3,"name":"Splash","category":"Acoustic","tags":["short","bright","metallic"],"values":{"4000":40,"4002":3,"4005":30,"4007":30,"4011":17,"4012":31,"4013":100,"4014":100,"4015":3,"4016":3,"4020":80}},{"voice":4,"name":"Acoustic Hat","category":"Acoustic","tags":["bright"],"values":{"5000":67,"5002":4,"5005":6,"5010":50,"5012":80,"5013":0,"5014":3,"5016":8,"5017":80,"5019":100}},{"voice":4,"name":"Analog Bright","category":"Analog","tags":["bright","short"],"values":{"5000":30,"5002":3,"5005":4,"5010":40,"5011":55,"5014":3,"5015":3,"5019":110,"5020":20}},{"voice":4,"name":"Analog Hat","category":"Analog","tags":["short","metallic"],"values":{"5000":30,"5002":3,"5005":5,"5010":40,"5011":55,"5014":3,"5015":3,"5019":100}},{"voice":4,"name":"Hat Sweep","category":"FX","tags":["modulated"],"values":{"5000":67,"5002":4,"5005":10,"5012":0,"5013":0,"5019":90,"5020":50,"5021":3,"5023":60,"5025":50,"5027":1,"5029":20}},{"voice":4,"name":"Lo-Fi Hat","category":"Lo-Fi","tags":["lo-fi","short"],"values":{"5000":30,"5002":3,"5005":5,"5010":40,"5011":55,"5014":3,"5015":3,"5019":100,"5032":70}},{"voice":4,"name":"Maquina Hat 01 Closed","category":"Metallic","tags":["short","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":6,"5006":4,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":125,"5020":10,"5021":1}},{"voice":4,"name":"Maquina Hat 02 Open","category":"Metallic","tags":["long","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":40,"5006":6,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":115,"5020":10,"5021":1}},{"voice":4,"name":"Metallic Hat","category":"Metallic","tags":["metallic"],"values":{"5000":33,"5002":3,"5005":6,"5010":45,"5011":26,"5014":3,"5015":3,"5019":110,"5020":50,"5021":2}},{"voice":4,"name":"Metallic Tick","category":"Metallic","tags":["short","metallic"],"values":{"5000":38,"5002":3,"5005":2,"5010":50,"5014":3,"5019":105}},{"voice":4,"name":"Noise Hat","category":"Noise","tags":["noisy","bright"],"values":{"5000":67,"5002":4,"5005":4,"5012":0,"5013":0,"5019":105}},{"voice":4,"name":"Pedal Hat","category":"Acoustic","tags":["dark","soft","short"],"values":{"5000":55,"5002":4,"5005":4,"5010":45,"5012":60,"5013":0,"5014":3,"5019":110,"5021":0}},{"voice":4,"name":"Recipe Closed Hat","category":"Metallic","tags":["short","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":8,"5006":5,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":120,"5020":10,"5021":1}},{"voice":4,"name":"Recipe Noise Hat","category":"Noise","tags":["short","noisy"],"values":{"5000":67,"5002":4,"5004":0,"5005":10,"5006":5,"5012":0,"5013":0,"5019":120,"5020":10,"5021":1}},{"voice":4,"name":"Recipe Open Hat","category":"Metallic","tags":["long","metallic","bright"],"values":{"5000":50,"5002":3,"5004":0,"5005":40,"5006":6,"5010":40,"5011":58,"5012":120,"5013":120,"5014":3,"5015":3,"5019":120,"5020":10,"5021":1}},{"voice":4,"name":"Shaker","category":"Noise","tags":["soft","noisy"],"values":{"5000":60,"5002":4,"5004":10,"5005":8,"5012":0,"5013":0,"5019":105,"5021":2}},{"voice":4,"name":"SOS 808 Hat","category":"Analog","tags":["short","metallic"],"values":{"5000":12,"5002":3,"5004":0,"5005":10,"5006":5,"5010":19,"5011":6,"5012":110,"5013":110,"5014":3,"5015":3,"5019":118,"5020":15,"5021":1}}]'), Kl = {
  presets: zl
}, Rs = Kl.presets;
function wo(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of Rs) {
    if (i.voice !== e) continue;
    const n = t.get(i.category) ?? [];
    n.push(i), t.set(i.category, n);
  }
  return [...t];
}
function Bl(e, t) {
  const i = { ...e, [ye.voice]: t.voice };
  for (const n of pt[t.voice].params) i[n.id] = t.values[n.id] ?? n.default;
  return i;
}
const jl = { class: "device" }, Ul = { class: "titlebar" }, Gl = { class: "lbl" }, Xl = {
  key: 0,
  selected: ""
}, Jl = ["label"], Yl = ["value", "selected"], Zl = {
  class: "voicedots",
  "aria-hidden": "true"
}, Ql = ["disabled", "title"], ec = ["disabled", "title"], tc = { class: "editor lxr" }, ic = { class: "sec" }, nc = { class: "voices" }, oc = ["aria-pressed", "onPointerenter", "onPointerleave", "onClick"], sc = { class: "engname" }, ac = ["aria-label"], rc = { class: "row spread" }, lc = ["value"], cc = { class: "sec" }, uc = { class: "cards" }, fc = { class: "row" }, dc = /* @__PURE__ */ Ai({
  __name: "LxrEditor",
  setup(e) {
    const t = tt(Yt), i = oe(() => t.values[ye.voice]), n = oe(() => pt[i.value]), o = oe(() => yl.map(([p, m]) => ({ key: p, title: m, params: n.value.params.filter((g) => g.section === p) })).filter((p) => p.params.length)), s = oe(() => wo(i.value)), a = oe(() => Rs.some((p) => p.voice === i.value && p.name === t.presetName.value)), r = (p) => p.kind === "int";
    function l(p) {
      const [m, g] = p.target.value.split(":").map(Number), O = wo(m).flatMap(([, A]) => A)[g];
      O && t.applyValues(Bl(t.values, O), O.name);
    }
    function d() {
      const p = Fn(), m = { ...t.values };
      for (const g of n.value.params) m[g.id] = p[g.id];
      t.applyValues(m, "Init");
    }
    function f(p) {
      if (!(p.metaKey || p.ctrlKey) || p.altKey) return;
      const m = p.key.toLowerCase(), g = m === "z" ? p.shiftKey ? "redo" : "undo" : m === "y" && p.ctrlKey && !p.metaKey ? "redo" : null;
      if (!g) return;
      const O = p.target;
      O && (O.tagName === "INPUT" || O.tagName === "TEXTAREA" || O.isContentEditable) || (p.preventDefault(), t.requestHistory(g));
    }
    return (p, m) => ($(), U("div", {
      class: "scroller",
      onKeydown: f
    }, [
      E("div", jl, [
        E("div", Ul, [
          m[9] || (m[9] = E("span", {
            class: "onoff",
            "aria-hidden": "true"
          }, null, -1)),
          m[10] || (m[10] = E("h1", null, "LXR Drums", -1)),
          E("span", Gl, le(n.value.name) + " · LXR-02 drum voice", 1),
          m[11] || (m[11] = E("span", { class: "sp" }, null, -1)),
          E("select", {
            "aria-label": "Preset",
            onChange: l
          }, [
            a.value ? Jn("", !0) : ($(), U("option", Xl, le(R(t).presetName.value), 1)),
            ($(!0), U(ie, null, ut(s.value, ([g, O]) => ($(), U("optgroup", {
              key: g,
              label: g
            }, [
              ($(!0), U(ie, null, ut(O, (A) => ($(), U("option", {
                key: A.name,
                value: `${i.value}:${s.value.flatMap(([, Y]) => Y).indexOf(A)}`,
                selected: a.value && A.name === R(t).presetName.value
              }, le(A.name), 9, Yl))), 128))
            ], 8, Jl))), 128))
          ], 32),
          E("span", Zl, [
            E("i", {
              class: _t({ on: R(t).activity.value > 0 })
            }, null, 2)
          ]),
          R(t).history.value ? ($(), U(ie, { key: 0 }, [
            E("button", {
              class: "pill",
              disabled: !R(t).history.value.canUndo,
              "aria-label": "Undo",
              title: R(t).history.value.undoLabel ? `Undo ${R(t).history.value.undoLabel}` : "Undo",
              onClick: m[0] || (m[0] = (g) => R(t).requestHistory("undo"))
            }, "↶", 8, Ql),
            E("button", {
              class: "pill",
              disabled: !R(t).history.value.canRedo,
              "aria-label": "Redo",
              title: R(t).history.value.redoLabel ? `Redo ${R(t).history.value.redoLabel}` : "Redo",
              onClick: m[1] || (m[1] = (g) => R(t).requestHistory("redo"))
            }, "↷", 8, ec)
          ], 64)) : Jn("", !0),
          E("button", {
            class: "pill",
            title: "Reset this voice to the Initkit",
            onClick: d
          }, "Init")
        ]),
        E("div", tc, [
          E("section", ic, [
            E("h2", null, [
              m[12] || (m[12] = E("span", null, "Voice", -1)),
              E("span", null, le(i.value + 1) + " / " + le(R(pt).length), 1)
            ]),
            E("div", nc, [
              ($(!0), U(ie, null, ut(R(pt), (g) => ($(), U("button", {
                key: g.id,
                class: "eb",
                "aria-pressed": g.index === i.value,
                onPointerenter: (O) => R(t).setHover({ kind: "algorithm", voice: g.index }),
                onPointerleave: (O) => R(t).setHover({ kind: "algorithm", voice: g.index }, !0),
                onClick: (O) => R(t).set(R(ye).voice, g.index)
              }, le(g.name), 41, oc))), 128))
            ]),
            E("div", sc, [
              E("b", null, le(n.value.name), 1),
              E("span", {
                class: "infoicon",
                tabindex: "0",
                role: "img",
                "aria-label": `How the ${n.value.name} voice works`,
                onPointerenter: m[2] || (m[2] = (g) => R(t).setHover({ kind: "algorithm", voice: i.value })),
                onPointerleave: m[3] || (m[3] = (g) => R(t).setHover({ kind: "algorithm", voice: i.value }, !0)),
                onFocus: m[4] || (m[4] = (g) => R(t).setHover({ kind: "algorithm", voice: i.value })),
                onBlur: m[5] || (m[5] = (g) => R(t).setHover({ kind: "algorithm", voice: i.value }, !0))
              }, "i", 40, ac)
            ]),
            E("div", rc, [
              ue(go, {
                id: R(ye).keyTrack
              }, null, 8, ["id"]),
              ue(xo, {
                id: R(ye).gain
              }, null, 8, ["id"]),
              E("div", {
                class: "field",
                onPointerenter: m[7] || (m[7] = (g) => R(t).setHover({ kind: "param", id: R(ye).tempo, name: "Tempo" })),
                onPointerleave: m[8] || (m[8] = (g) => R(t).setHover({ kind: "param", id: R(ye).tempo, name: "Tempo" }, !0))
              }, [
                m[13] || (m[13] = E("span", { class: "lbl" }, "Tempo", -1)),
                E("input", {
                  class: "num",
                  type: "number",
                  min: "20",
                  max: "300",
                  step: "1",
                  value: R(t).values[R(ye).tempo],
                  "aria-label": "Tempo",
                  onChange: m[6] || (m[6] = (g) => R(t).set(R(ye).tempo, Number(g.target.value)))
                }, null, 40, lc)
              ], 32)
            ]),
            ue(Ll, {
              placeholder: `Hover a control for what it does on the ${n.value.name}, or the i for how the voice works.`
            }, null, 8, ["placeholder"])
          ]),
          E("section", cc, [
            E("div", uc, [
              ($(!0), U(ie, null, ut(o.value, (g) => ($(), U("div", {
                key: g.key,
                class: _t(["card", `card-${g.key}`])
              }, [
                E("h3", null, le(g.title), 1),
                E("div", fc, [
                  ($(!0), U(ie, null, ut(g.params, (O) => ($(), U(ie, {
                    key: O.id
                  }, [
                    r(O) ? ($(), on(xo, {
                      key: 0,
                      id: O.id
                    }, null, 8, ["id"])) : ($(), on(go, {
                      key: 1,
                      id: O.id
                    }, null, 8, ["id"]))
                  ], 64))), 128))
                ])
              ], 2))), 128))
            ])
          ])
        ])
      ])
    ], 32));
  }
});
class _o extends HTMLElement {
  constructor() {
    super();
    Ci(this, "app");
    Ci(this, "store", wl({
      parameters: (i, n) => this.dispatchEvent(new CustomEvent("parameters-change", {
        detail: { changes: i, gesture: n },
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
    i.textContent = pl;
    const n = document.createElement("div");
    this.shadowRoot.replaceChildren(i, n);
    const o = this.store;
    this.app = fl({ render: () => Dr(dc) }), this.app.provide(Yt, o), this.app.mount(n);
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
function hc() {
  const e = customElements.get("lxr-editor");
  return e || (customElements.define("lxr-editor", _o), _o);
}
export {
  _o as LxrEditorElement,
  hc as registerLxrEditor
};
