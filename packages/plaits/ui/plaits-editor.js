var No = Object.defineProperty;
var Bo = (e, t, n) => t in e ? No(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var $n = (e, t, n) => Bo(e, typeof t != "symbol" ? t + "" : t, n);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function ya(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ee = {}, vt = [], qe = () => {
}, Ps = () => !1, Tn = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Cn = (e) => e.startsWith("onUpdate:"), re = Object.assign, xa = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, zo = Object.prototype.hasOwnProperty, $ = (e, t) => zo.call(e, t), L = Array.isArray, rt = (e) => Ot(e) === "[object Map]", wn = (e) => Ot(e) === "[object Set]", Wa = (e) => Ot(e) === "[object Date]", N = (e) => typeof e == "function", ae = (e) => typeof e == "string", We = (e) => typeof e == "symbol", X = (e) => e !== null && typeof e == "object", Os = (e) => (X(e) || N(e)) && N(e.then) && N(e.catch), Ts = Object.prototype.toString, Ot = (e) => Ts.call(e), $o = (e) => Ot(e).slice(8, -1), Cs = (e) => Ot(e) === "[object Object]", Va = (e) => ae(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Nt = /* @__PURE__ */ ya(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), qo = 1e4, En = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((a) => {
    const s = t[a];
    return s !== void 0 ? s : (++n > qo && (t = /* @__PURE__ */ Object.create(null), n = 1), t[a] = e(a));
  });
}, Wo = /-\w/g, Ce = /* @__PURE__ */ En((e) => e.replace(Wo, (t) => t.slice(1).toUpperCase())), Xo = /\B([A-Z])/g, yt = /* @__PURE__ */ En(
  (e) => e.replace(Xo, "-$1").toLowerCase()
), Es = /* @__PURE__ */ En((e) => e.charAt(0).toUpperCase() + e.slice(1)), qn = /* @__PURE__ */ En((e) => e ? `on${Es(e)}` : ""), ze = (e, t) => !Object.is(e, t), Wn = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Rs = (e, t, n, a = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: a,
    value: n
  });
}, jo = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let Xa;
const Rn = () => Xa || (Xa = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Fn(e) {
  if (L(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const a = e[n], s = ae(a) ? Zo(a) : Fn(a);
      if (s)
        for (const o in s)
          t[o] = s[o];
    }
    return t;
  } else if (ae(e) || X(e))
    return e;
}
const Go = /;(?![^(]*\))/g, Ko = /:([^]+)/, Qo = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Zo(e) {
  const t = {};
  return e.replace(Qo, (n) => n.startsWith("/*") ? "" : n).split(Go).forEach((n) => {
    if (n) {
      const a = n.split(Ko);
      a.length > 1 && (t[a[0].trim()] = a[1].trim());
    }
  }), t;
}
function _t(e) {
  let t = "";
  if (ae(e))
    t = e;
  else if (L(e))
    for (let n = 0; n < e.length; n++) {
      const a = _t(e[n]);
      a && (t += a + " ");
    }
  else if (X(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const Yo = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Jo = /* @__PURE__ */ ya(Yo);
function Fs(e) {
  return !!e || e === "";
}
function ei(e, t, n) {
  if (e.length !== t.length) return !1;
  let a = !0;
  for (let s = 0; a && s < e.length; s++)
    a = Hn(e[s], t[s], n);
  return a;
}
function ja(e, t, n) {
  if (e.size !== t.size) return !1;
  const a = Array.from(t), s = new Uint8Array(a.length);
  for (const o of e) {
    let i = -1;
    for (let r = 0; r < a.length; r++)
      if (!s[r] && Hn(o, a[r], n)) {
        i = r;
        break;
      }
    if (i < 0) return !1;
    s[i] = 1;
  }
  return !0;
}
function ti(e, t, n) {
  let a = rt(e), s = rt(t);
  if (a || s || (a = wn(e), s = wn(t), a || s))
    return a && s ? ja(e, t, n) : !1;
  const o = Object.keys(e).length, i = Object.keys(t).length;
  if (o !== i)
    return !1;
  for (const r in e) {
    const l = $(e, r), d = $(t, r);
    if (l && !d || !l && d || !Hn(e[r], t[r], n))
      return !1;
  }
  return Ka(e) === Ka(t);
}
function Ga(e, t, n, a) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, o] = n;
  if (s.has(e) || o.has(t))
    return s.get(e) === t && o.get(t) === e;
  s.set(e, t), o.set(t, e);
  const i = a(e, t, n);
  return s.delete(e), o.delete(t), i;
}
function Hn(e, t, n) {
  if (e === t) return !0;
  let a = Wa(e), s = Wa(t);
  return a || s ? a && s ? e.getTime() === t.getTime() : !1 : (a = We(e), s = We(t), a || s ? e === t : (a = L(e), s = L(t), a || s ? a && s ? Ga(e, t, n, ei) : !1 : (a = X(e), s = X(t), a || s ? !a || !s ? !1 : Ga(e, t, n, ti) : String(e) === String(t))));
}
function Ka(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Ot(e) : String(e);
}
const Hs = (e) => !!(e && e.__v_isRef === !0), G = (e) => ae(e) ? e : e == null ? "" : L(e) || X(e) && (e.toString === Ts || !N(e.toString)) ? Hs(e) ? G(e.value) : JSON.stringify(e, Ls, 2) : String(e), Ls = (e, t) => Hs(t) ? Ls(e, t.value) : rt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [a, s], o) => (n[Xn(a, o) + " =>"] = s, n),
    {}
  )
} : wn(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => Xn(n))
} : We(t) ? Xn(t) : X(t) && !L(t) && !Cs(t) ? String(t) : t, Xn = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    We(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let de;
class ni {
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
      let t, n;
      if (this.scopes) {
        const a = this.scopes.slice();
        for (t = 0, n = a.length; t < n; t++)
          a[t].pause();
      }
      for (t = 0, n = this.effects.length; t < n; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, n;
      if (this.scopes) {
        const s = this.scopes.slice();
        for (t = 0, n = s.length; t < n; t++)
          s[t].resume();
      }
      const a = this.effects.slice();
      for (t = 0, n = a.length; t < n; t++)
        a[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = de;
      try {
        return de = this, t();
      } finally {
        de = n;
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
      let n, a;
      for (n = 0, a = this.effects.length; n < a; n++)
        this.effects[n].stop();
      for (this.effects.length = 0, n = 0, a = this.cleanups.length; n < a; n++)
        this.cleanups[n]();
      if (this.cleanups.length = 0, this.scopes) {
        const s = this.scopes.slice();
        for (n = 0, a = s.length; n < a; n++)
          s[n].stop(!0);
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
function ai() {
  return de;
}
let Y;
const jn = /* @__PURE__ */ new WeakSet();
class Us {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, de && (de.active ? de.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, jn.has(this) && (jn.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Ds(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Qa(this), Ns(this);
    const t = Y, n = Ee;
    Y = this, Ee = !0;
    try {
      return this.fn();
    } finally {
      Bs(this), Y = t, Ee = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Aa(t);
      this.deps = this.depsTail = void 0, Qa(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? jn.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    ca(this) && this.run();
  }
  get dirty() {
    return ca(this);
  }
}
let Is = 0, Bt, zt;
function Ds(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = zt, zt = e;
    return;
  }
  e.next = Bt, Bt = e;
}
function Sa() {
  Is++;
}
function ka() {
  if (--Is > 0)
    return;
  if (zt) {
    let t = zt;
    for (zt = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Bt; ) {
    let t = Bt;
    for (Bt = void 0; t; ) {
      const n = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (a) {
          e || (e = a);
        }
      t = n;
    }
  }
  if (e) throw e;
}
function Ns(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Bs(e) {
  let t, n = e.depsTail, a = n;
  for (; a; ) {
    const s = a.prevDep;
    a.version === -1 ? (a === n && (n = s), Aa(a), si(a)) : t = a, a.dep.activeLink = a.prevActiveLink, a.prevActiveLink = void 0, a = s;
  }
  e.deps = t, e.depsTail = n;
}
function ca(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (zs(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function zs(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Kt) || (e.globalVersion = Kt, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ca(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = Y, a = Ee;
  Y = e, Ee = !0;
  try {
    Ns(e);
    const s = e.fn(e._value);
    (t.version === 0 || ze(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    Y = n, Ee = a, Bs(e), e.flags &= -3;
  }
}
function Aa(e, t = !1) {
  const { dep: n, prevSub: a, nextSub: s } = e;
  if (a && (a.nextSub = s, e.prevSub = void 0), s && (s.prevSub = a, e.nextSub = void 0), n.subs === e && (n.subs = a, !a && n.computed)) {
    n.computed.flags &= -5;
    for (let o = n.computed.deps; o; o = o.nextDep)
      Aa(o, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function si(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let Ee = !0;
const $s = [];
function Xe() {
  $s.push(Ee), Ee = !1;
}
function je() {
  const e = $s.pop();
  Ee = e === void 0 ? !0 : e;
}
function Qa(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = Y;
    Y = void 0;
    try {
      t();
    } finally {
      Y = n;
    }
  }
}
let Kt = 0;
class oi {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Ma {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!Y || !Ee || Y === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== Y)
      n = this.activeLink = new oi(Y, this), Y.deps ? (n.prevDep = Y.depsTail, Y.depsTail.nextDep = n, Y.depsTail = n) : Y.deps = Y.depsTail = n, qs(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const a = n.nextDep;
      a.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = a), n.prevDep = Y.depsTail, n.nextDep = void 0, Y.depsTail.nextDep = n, Y.depsTail = n, Y.deps === n && (Y.deps = a);
    }
    return n;
  }
  trigger(t) {
    this.version++, Kt++, this.notify(t);
  }
  notify(t) {
    Sa();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      ka();
    }
  }
}
function qs(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let a = t.deps; a; a = a.nextDep)
        qs(a);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const ua = /* @__PURE__ */ new WeakMap(), bt = /* @__PURE__ */ Symbol(
  ""
), da = /* @__PURE__ */ Symbol(
  ""
), Qt = /* @__PURE__ */ Symbol(
  ""
);
function fe(e, t, n) {
  if (Ee && Y) {
    let a = ua.get(e);
    a || ua.set(e, a = /* @__PURE__ */ new Map());
    let s = a.get(n);
    s || (a.set(n, s = new Ma()), s.map = a, s.key = n), s.track();
  }
}
function et(e, t, n, a, s, o) {
  const i = ua.get(e);
  if (!i) {
    Kt++;
    return;
  }
  const r = (l) => {
    l && l.trigger();
  };
  if (Sa(), t === "clear")
    i.forEach(r);
  else {
    const l = L(e), d = l && Va(n);
    if (l && n === "length") {
      const u = Number(a);
      i.forEach((f, m) => {
        (m === "length" || m === Qt || !We(m) && m >= u) && r(f);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && r(i.get(n)), d && r(i.get(Qt)), t) {
        case "add":
          l ? d && r(i.get("length")) : (r(i.get(bt)), rt(e) && r(i.get(da)));
          break;
        case "delete":
          l || (r(i.get(bt)), rt(e) && r(i.get(da)));
          break;
        case "set":
          rt(e) && r(i.get(bt));
          break;
      }
  }
  ka();
}
function Vt(e) {
  const t = /* @__PURE__ */ W(e);
  return t === e || (fe(t, "iterate", Qt), /* @__PURE__ */ ke(e)) ? t : /* @__PURE__ */ Ge(e) ? /* @__PURE__ */ lt(e) ? t.map((n) => ct(Me(n))) : t.map(ct) : t.map(Me);
}
function Ln(e) {
  return fe(e = /* @__PURE__ */ W(e), "iterate", Qt), e;
}
function Ie(e, t) {
  return /* @__PURE__ */ Ge(e) ? ct(/* @__PURE__ */ lt(e) ? Me(t) : t) : Me(t);
}
const ii = {
  __proto__: null,
  [Symbol.iterator]() {
    return Gn(this, Symbol.iterator, (e) => Ie(this, e));
  },
  concat(...e) {
    return Vt(this).concat(
      ...e.map((t) => L(t) ? Vt(t) : t)
    );
  },
  entries() {
    return Gn(this, "entries", (e) => (e[1] = Ie(this, e[1]), e));
  },
  every(e, t) {
    return Ze(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return Ze(
      this,
      "filter",
      e,
      t,
      (n) => n.map((a) => Ie(this, a)),
      arguments
    );
  },
  find(e, t) {
    return Ze(
      this,
      "find",
      e,
      t,
      (n) => Ie(this, n),
      arguments
    );
  },
  findIndex(e, t) {
    return Ze(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return Ze(
      this,
      "findLast",
      e,
      t,
      (n) => Ie(this, n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return Ze(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return Ze(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Kn(this, "includes", e);
  },
  indexOf(...e) {
    return Kn(this, "indexOf", e);
  },
  join(e) {
    return Vt(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Kn(this, "lastIndexOf", e);
  },
  map(e, t) {
    return Ze(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Et(this, "pop");
  },
  push(...e) {
    return Et(this, "push", e);
  },
  reduce(e, ...t) {
    return Ya(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Ya(this, "reduceRight", e, t);
  },
  shift() {
    return Et(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return Ze(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Et(this, "splice", e);
  },
  toReversed() {
    return Vt(this).toReversed();
  },
  toSorted(e) {
    return Vt(this).toSorted(e);
  },
  toSpliced(...e) {
    return Vt(this).toSpliced(...e);
  },
  unshift(...e) {
    return Et(this, "unshift", e);
  },
  values() {
    return Gn(this, "values", (e) => Ie(this, e));
  }
};
function Gn(e, t, n) {
  const a = Ln(e), s = a[t], o = s.call(a);
  if (a !== e && !/* @__PURE__ */ ke(e)) {
    if (o[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(o));
      return i.next = () => Za(o.next(), n), s !== Ws[t] && Object.defineProperties(i, {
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
      }), i;
    }
    o._next = o.next, o.next = () => Za(o._next(), n);
  }
  return o;
}
function Za(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Ws = Array.prototype;
function Ze(e, t, n, a, s, o) {
  const i = Ln(e), r = i !== e && !/* @__PURE__ */ ke(e), l = i[t];
  if (l !== Ws[t]) {
    const f = l.apply(e, o);
    return r ? Me(f) : f;
  }
  let d = n;
  i !== e && (r ? d = function(f, m) {
    return n.call(this, Ie(e, f), m, e);
  } : n.length > 2 && (d = function(f, m) {
    return n.call(this, f, m, e);
  }));
  const u = l.call(i, d, a);
  return r && s ? s(u) : u;
}
function Ya(e, t, n, a) {
  const s = Ln(e), o = s !== e && !/* @__PURE__ */ ke(e);
  let i = n, r = !1;
  s !== e && (o ? (r = a.length === 0, i = function(d, u, f) {
    return r && (r = !1, d = Ie(e, d)), n.call(this, d, Ie(e, u), f, e);
  }) : n.length > 3 && (i = function(d, u, f) {
    return n.call(this, d, u, f, e);
  }));
  const l = s[t](i, ...a);
  return r ? Ie(e, l) : l;
}
function Kn(e, t, n) {
  const a = /* @__PURE__ */ W(e);
  fe(a, "iterate", Qt);
  const s = a[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ Ta(n[0]) ? (n[0] = /* @__PURE__ */ W(n[0]), a[t](...n)) : s;
}
function Et(e, t, n = []) {
  Xe(), Sa();
  const a = (/* @__PURE__ */ W(e))[t].apply(e, n);
  return ka(), je(), a;
}
const ri = /* @__PURE__ */ ya("__proto__,__v_isRef,__isVue"), Xs = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(We)
);
function li(e) {
  We(e) || (e = String(e));
  const t = /* @__PURE__ */ W(this);
  return fe(t, "has", e), t.hasOwnProperty(e);
}
class js {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, a) {
    if (n === "__v_skip") return t.__v_skip;
    const s = this._isReadonly, o = this._isShallow;
    if (n === "__v_isReactive")
      return !s;
    if (n === "__v_isReadonly")
      return s;
    if (n === "__v_isShallow")
      return o;
    if (n === "__v_raw")
      return a === (s ? o ? bi : Zs : o ? Qs : Ks).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(a) ? t : void 0;
    const i = L(t);
    if (!s) {
      let l;
      if (i && (l = ii[n]))
        return l;
      if (n === "hasOwnProperty")
        return li;
    }
    const r = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ he(t) ? t : a
    );
    if ((We(n) ? Xs.has(n) : ri(n)) || (s || fe(t, "get", n), o))
      return r;
    if (/* @__PURE__ */ he(r)) {
      const l = i && Va(n) ? r : r.value;
      return s && X(l) ? /* @__PURE__ */ ha(l) : l;
    }
    return X(r) ? s ? /* @__PURE__ */ ha(r) : /* @__PURE__ */ Un(r) : r;
  }
}
class Gs extends js {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, a, s) {
    let o = t[n];
    const i = L(t) && Va(n);
    if (!this._isShallow) {
      const d = /* @__PURE__ */ Ge(o);
      if (!/* @__PURE__ */ ke(a) && !/* @__PURE__ */ Ge(a) && (o = /* @__PURE__ */ W(o), a = /* @__PURE__ */ W(a)), !i && /* @__PURE__ */ he(o) && !/* @__PURE__ */ he(a))
        return d || (o.value = a), !0;
    }
    const r = i ? Number(n) < t.length : $(t, n), l = Reflect.set(
      t,
      n,
      a,
      /* @__PURE__ */ he(t) ? t : s
    );
    return t === /* @__PURE__ */ W(s) && l && (r ? ze(a, o) && et(t, "set", n, a) : et(t, "add", n, a)), l;
  }
  deleteProperty(t, n) {
    const a = $(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && a && et(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const a = Reflect.has(t, n);
    return (!We(n) || !Xs.has(n)) && fe(t, "has", n), a;
  }
  ownKeys(t) {
    return fe(
      t,
      "iterate",
      L(t) ? "length" : bt
    ), Reflect.ownKeys(t);
  }
}
class ci extends js {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, n) {
    return !0;
  }
  deleteProperty(t, n) {
    return !0;
  }
}
const ui = /* @__PURE__ */ new Gs(), di = /* @__PURE__ */ new ci(), fi = /* @__PURE__ */ new Gs(!0);
const fa = (e) => e, un = (e) => Reflect.getPrototypeOf(e);
function hi(e, t, n) {
  return function(...a) {
    const s = this.__v_raw, o = /* @__PURE__ */ W(s), i = rt(o), r = e === "entries" || e === Symbol.iterator && i, l = e === "keys" && i, d = s[e](...a), u = n ? fa : t ? ct : Me;
    return !t && fe(
      o,
      "iterate",
      l ? da : bt
    ), re(
      // inheriting all iterator properties
      Object.create(d),
      {
        // iterator protocol
        next() {
          const { value: f, done: m } = d.next();
          return m ? { value: f, done: m } : {
            value: r ? [u(f[0]), u(f[1])] : u(f),
            done: m
          };
        }
      }
    );
  };
}
function dn(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function pi(e, t) {
  const n = {
    get(s) {
      const o = this.__v_raw, i = /* @__PURE__ */ W(o), r = /* @__PURE__ */ W(s);
      e || (ze(s, r) && fe(i, "get", s), fe(i, "get", r));
      const { has: l } = un(i), d = t ? fa : e ? ct : Me;
      if (l.call(i, s))
        return d(o.get(s));
      if (l.call(i, r))
        return d(o.get(r));
      o !== i && o.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && fe(/* @__PURE__ */ W(s), "iterate", bt), s.size;
    },
    has(s) {
      const o = this.__v_raw, i = /* @__PURE__ */ W(o), r = /* @__PURE__ */ W(s);
      return e || (ze(s, r) && fe(i, "has", s), fe(i, "has", r)), s === r ? o.has(s) : o.has(s) || o.has(r);
    },
    forEach(s, o) {
      const i = this, r = i.__v_raw, l = /* @__PURE__ */ W(r), d = t ? fa : e ? ct : Me;
      return !e && fe(l, "iterate", bt), r.forEach((u, f) => s.call(o, d(u), d(f), i));
    }
  };
  return re(
    n,
    e ? {
      add: dn("add"),
      set: dn("set"),
      delete: dn("delete"),
      clear: dn("clear")
    } : {
      add(s) {
        const o = /* @__PURE__ */ W(this), i = un(o), r = /* @__PURE__ */ W(s), l = !t && !/* @__PURE__ */ ke(s) && !/* @__PURE__ */ Ge(s) ? r : s;
        return i.has.call(o, l) || ze(s, l) && i.has.call(o, s) || ze(r, l) && i.has.call(o, r) || (o.add(l), et(o, "add", l, l)), this;
      },
      set(s, o) {
        !t && !/* @__PURE__ */ ke(o) && !/* @__PURE__ */ Ge(o) && (o = /* @__PURE__ */ W(o));
        const i = /* @__PURE__ */ W(this), { has: r, get: l } = un(i);
        let d = r.call(i, s);
        d || (s = /* @__PURE__ */ W(s), d = r.call(i, s));
        const u = l.call(i, s);
        return i.set(s, o), d ? ze(o, u) && et(i, "set", s, o) : et(i, "add", s, o), this;
      },
      delete(s) {
        const o = /* @__PURE__ */ W(this), { has: i, get: r } = un(o);
        let l = i.call(o, s);
        l || (s = /* @__PURE__ */ W(s), l = i.call(o, s)), r && r.call(o, s);
        const d = o.delete(s);
        return l && et(o, "delete", s, void 0), d;
      },
      clear() {
        const s = /* @__PURE__ */ W(this), o = s.size !== 0, i = s.clear();
        return o && et(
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
    n[s] = hi(s, e, t);
  }), n;
}
function Pa(e, t) {
  const n = pi(e, t);
  return (a, s, o) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? a : Reflect.get(
    $(n, s) && s in a ? n : a,
    s,
    o
  );
}
const mi = {
  get: /* @__PURE__ */ Pa(!1, !1)
}, gi = {
  get: /* @__PURE__ */ Pa(!1, !0)
}, vi = {
  get: /* @__PURE__ */ Pa(!0, !1)
};
const Ks = /* @__PURE__ */ new WeakMap(), Qs = /* @__PURE__ */ new WeakMap(), Zs = /* @__PURE__ */ new WeakMap(), bi = /* @__PURE__ */ new WeakMap();
function wi(e) {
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
function Un(e) {
  return /* @__PURE__ */ Ge(e) ? e : Oa(
    e,
    !1,
    ui,
    mi,
    Ks
  );
}
// @__NO_SIDE_EFFECTS__
function _i(e) {
  return Oa(
    e,
    !1,
    fi,
    gi,
    Qs
  );
}
// @__NO_SIDE_EFFECTS__
function ha(e) {
  return Oa(
    e,
    !0,
    di,
    vi,
    Zs
  );
}
function Oa(e, t, n, a, s) {
  if (!X(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const o = s.get(e);
  if (o)
    return o;
  const i = wi($o(e));
  if (i === 0)
    return e;
  const r = new Proxy(
    e,
    i === 2 ? a : n
  );
  return s.set(e, r), r;
}
// @__NO_SIDE_EFFECTS__
function lt(e) {
  return /* @__PURE__ */ Ge(e) ? /* @__PURE__ */ lt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Ge(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function ke(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Ta(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function W(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ W(t) : e;
}
function yi(e) {
  return !$(e, "__v_skip") && Object.isExtensible(e) && Rs(e, "__v_skip", !0), e;
}
const Me = (e) => X(e) ? /* @__PURE__ */ Un(e) : e, ct = (e) => X(e) ? /* @__PURE__ */ ha(e) : e;
// @__NO_SIDE_EFFECTS__
function he(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Qn(e) {
  return xi(e, !1);
}
function xi(e, t) {
  return /* @__PURE__ */ he(e) ? e : new Vi(e, t);
}
class Vi {
  constructor(t, n) {
    this.dep = new Ma(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ W(t), this._value = n ? t : Me(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, a = this.__v_isShallow || /* @__PURE__ */ ke(t) || /* @__PURE__ */ Ge(t);
    t = a ? t : /* @__PURE__ */ W(t), ze(t, n) && (this._rawValue = t, this._value = a ? t : Me(t), this.dep.trigger());
  }
}
function w(e) {
  return /* @__PURE__ */ he(e) ? e.value : e;
}
const Si = {
  get: (e, t, n) => t === "__v_raw" ? e : w(Reflect.get(e, t, n)),
  set: (e, t, n, a) => {
    const s = e[t];
    return /* @__PURE__ */ he(s) && !/* @__PURE__ */ he(n) ? (s.value = n, !0) : Reflect.set(e, t, n, a);
  }
};
function Ys(e) {
  return /* @__PURE__ */ lt(e) ? e : new Proxy(e, Si);
}
class ki {
  constructor(t, n, a) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Ma(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Kt - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = a;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    Y !== this)
      return Ds(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return zs(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Ai(e, t, n = !1) {
  let a, s;
  return N(e) ? a = e : (a = e.get, s = e.set), new ki(a, s, n);
}
const fn = {}, _n = /* @__PURE__ */ new WeakMap();
let gt;
function Mi(e, t = !1, n = gt) {
  if (n) {
    let a = _n.get(n);
    a || _n.set(n, a = []), a.push(e);
  }
}
function Pi(e, t, n = ee) {
  const { immediate: a, deep: s, once: o, scheduler: i, augmentJob: r, call: l } = n, d = (T) => s ? T : /* @__PURE__ */ ke(T) || s === !1 || s === 0 ? it(T, 1) : it(T);
  let u, f, m, k, F = !1, C = !1;
  if (/* @__PURE__ */ he(e) ? (f = () => e.value, F = /* @__PURE__ */ ke(e)) : /* @__PURE__ */ lt(e) ? (f = () => d(e), F = !0) : L(e) ? (C = !0, F = e.some((T) => /* @__PURE__ */ lt(T) || /* @__PURE__ */ ke(T)), f = () => e.map((T) => {
    if (/* @__PURE__ */ he(T))
      return T.value;
    if (/* @__PURE__ */ lt(T))
      return d(T);
    if (N(T))
      return l ? l(T, 2) : T();
  })) : N(e) ? t ? f = l ? () => l(e, 2) : e : f = () => {
    if (m) {
      Xe();
      try {
        m();
      } finally {
        je();
      }
    }
    const T = gt;
    gt = u;
    try {
      return l ? l(e, 3, [k]) : e(k);
    } finally {
      gt = T;
    }
  } : f = qe, t && s) {
    const T = f, ne = s === !0 ? 1 / 0 : s;
    f = () => it(T(), ne);
  }
  const q = ai(), B = () => {
    u.stop(), q && q.active && xa(q.effects, u);
  };
  if (o && t) {
    const T = t;
    t = (...ne) => {
      try {
        return T(...ne);
      } finally {
        B();
      }
    };
  }
  let y = C ? new Array(e.length).fill(fn) : fn;
  const O = (T) => {
    if (!(!(u.flags & 1) || !u.dirty && !T))
      if (t) {
        const ne = u.run();
        if (T || s || F || (C ? ne.some((_e, le) => ze(_e, y[le])) : ze(ne, y))) {
          const _e = gt;
          Xe();
          try {
            m && m(), gt = u;
            const le = [
              ne,
              // pass undefined as the old value when it's changed for the first time
              y === fn ? void 0 : C && y[0] === fn ? [] : y,
              k
            ];
            y = ne, l ? l(t, 3, le) : (
              // @ts-expect-error
              t(...le)
            );
          } finally {
            gt = _e, je();
          }
        }
      } else
        u.run();
  };
  return r && r(O), u = new Us(f), u.scheduler = i ? () => i(O, !1) : O, k = (T) => Mi(T, !1, u), m = u.onStop = () => {
    const T = _n.get(u);
    if (T) {
      if (l)
        l(T, 4);
      else
        for (const ne of T) ne();
      _n.delete(u);
    }
  }, t ? a ? O(!0) : y = u.run() : i ? i(O.bind(null, !0), !0) : u.run(), B.pause = u.pause.bind(u), B.resume = u.resume.bind(u), B.stop = B, B;
}
function it(e, t = 1 / 0, n) {
  if (t <= 0 || !X(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ he(e))
    it(e.value, t, n);
  else if (L(e))
    for (let a = 0; a < e.length; a++)
      it(e[a], t, n);
  else if (wn(e) || rt(e))
    e.forEach((a) => {
      it(a, t, n);
    });
  else if (Cs(e)) {
    for (const a in e)
      it(e[a], t, n);
    for (const a of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, a) && it(e[a], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function sn(e, t, n, a) {
  try {
    return a ? e(...a) : e();
  } catch (s) {
    In(s, t, n);
  }
}
function Re(e, t, n, a) {
  if (N(e)) {
    const s = sn(e, t, n, a);
    return s && Os(s) && s.catch((o) => {
      In(o, t, n, void 0, !0);
    }), s;
  }
  if (L(e)) {
    const s = [];
    for (let o = 0; o < e.length; o++)
      s.push(Re(e[o], t, n, a));
    return s;
  }
}
function In(e, t, n, a = !0, s = !1) {
  const o = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: r } = t && t.appContext.config || ee;
  if (t) {
    let l = t.parent;
    const d = t.proxy, u = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; l; ) {
      const f = l.ec;
      if (f && !l.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || l.scope.active)) {
        for (let m = 0; m < f.length; m++)
          if (f[m](e, d, u) === !1)
            return;
      }
      l = l.parent;
    }
    if (i) {
      Xe(), sn(i, null, 10, [
        e,
        d,
        u
      ]), je();
      return;
    }
  }
  Oi(e, n, o, a, r);
}
function Oi(e, t, n, a = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const be = [];
let Te = -1;
const De = [];
let ot = null, kt = 0;
const Js = /* @__PURE__ */ Promise.resolve();
let yn = null;
function Ti(e) {
  const t = yn || Js;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Ci(e) {
  let t = Te + 1, n = be.length;
  for (; t < n; ) {
    const a = t + n >>> 1, s = be[a], o = Zt(s);
    o < e || o === e && s.flags & 2 ? t = a + 1 : n = a;
  }
  return t;
}
function Ca(e) {
  if (!(e.flags & 1)) {
    const t = Zt(e), n = be[be.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Zt(n) ? be.push(e) : be.splice(Ci(t), 0, e), e.flags |= 1, eo();
  }
}
function eo() {
  yn || (yn = Js.then(ao));
}
function Ei(e) {
  if (!L(e))
    ot && e.id === -1 ? ot.splice(kt + 1, 0, e) : e.flags & 1 || (De.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      De.push(e[t]);
  eo();
}
function to(e, t, n, a = Te + 1) {
  for (; a < be.length; a++) {
    const s = be[a];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      be.splice(a, 1), a = e ? a - 1 : Te, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function no(e, t, n = 0) {
  if (De.length) {
    let a = De, s = 0;
    if (t) {
      a = [];
      for (let i = 0; i < De.length; i++) {
        const r = De[i];
        (r.i !== void 0 ? !r.i || r.i.uid < n : t.has(r)) ? De[s++] = r : a.push(r);
      }
    }
    const o = [...new Set(a)].sort((i, r) => Zt(i) - Zt(r));
    if (De.length = s, ot) {
      for (let i = 0; i < o.length; i++)
        ot.push(o[i]);
      return;
    }
    for (ot = o, kt = 0; kt < ot.length; kt++) {
      const i = ot[kt];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    ot = null, kt = 0;
  }
}
let Zn = !1;
function Ri(e, t) {
  if (Zn) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(De);
  e(), Zn = !0;
  try {
    to(void 0, t), no(void 0, n, t);
  } finally {
    Zn = !1;
  }
}
const Zt = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function ao(e) {
  try {
    for (Te = 0; Te < be.length; Te++) {
      const t = be[Te];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), sn(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Te < be.length; Te++) {
      const t = be[Te];
      t && (t.flags &= -2);
    }
    Te = -1, be.length = 0, no(), yn = null, (be.length || De.length) && ao();
  }
}
let $e = null, so = null;
function xn(e) {
  const t = $e;
  return $e = e, so = e && e.type.__scopeId || null, t;
}
function Fi(e, t = $e, n) {
  if (!t || e._n)
    return e;
  const a = (...s) => {
    a._d && kn(-1);
    const o = xn(t), i = wt.length;
    let r;
    try {
      r = e(...s);
    } finally {
      for (let l = wt.length; l > i; l--) Po();
      xn(o), a._d && kn(1);
    }
    return r;
  };
  return a._n = !0, a._c = !0, a._d = !0, a;
}
function pt(e, t, n, a) {
  let s = e;
  if (a === "beforeMount")
    e._mount = e;
  else if (a === "beforeUpdate") {
    const r = t && t._mount;
    r && (r._latest = e, e._mount = r);
  } else if (a === "mounted") {
    const r = e._latest;
    e._mount = e._latest = void 0, r && (s = r, r._mount = void 0);
  }
  const o = s.dirs, i = t && t.dirs;
  for (let r = 0; r < o.length; r++) {
    let l = o[r];
    i ? l.oldValue = i[r].value : a === "mounted" && l.oldValue !== void 0 && (l = re({}, l, { oldValue: void 0 }));
    let d = l.dir[a];
    d && (Xe(), Re(d, n, 8, [
      e.el,
      l,
      s,
      t
    ]), je());
  }
}
function Hi(e, t) {
  if (we) {
    let n = we.provides;
    const a = we.parent && we.parent.provides;
    a === n && (n = we.provides = Object.create(a)), n[e] = t;
  }
}
function Ae(e, t, n = !1) {
  const a = Fr();
  if (a || At) {
    let s = At ? At._context.provides : a ? a.parent == null || a.ce ? a.vnode.appContext && a.vnode.appContext.provides : a.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && N(t) ? t.call(a && a.proxy) : t;
  }
}
const Li = /* @__PURE__ */ Symbol.for("v-scx"), Ui = () => Ae(Li);
function Yn(e, t, n) {
  return oo(e, t, n);
}
function oo(e, t, n = ee) {
  const { immediate: a, deep: s, flush: o, once: i } = n, r = re({}, n), l = t && a || !t && o !== "post";
  let d;
  if (an) {
    if (o === "sync") {
      const k = Ui();
      d = k.__watcherHandles || (k.__watcherHandles = []);
    } else if (!l) {
      const k = () => {
      };
      return k.stop = qe, k.resume = qe, k.pause = qe, k;
    }
  }
  const u = we;
  r.call = (k, F, C) => Re(k, u, F, C);
  let f = !1;
  o === "post" ? r.scheduler = (k) => {
    k.i = u, ge(k, u && u.suspense);
  } : o !== "sync" && (f = !0, r.scheduler = (k, F) => {
    F ? k() : Ca(k);
  }), r.augmentJob = (k) => {
    t && (k.flags |= 4), f && (k.flags |= 2, u && (k.id = u.uid, k.i = u));
  };
  const m = Pi(e, t, r);
  return an && (d ? d.push(m) : l && m()), m;
}
function Ii(e, t, n) {
  const a = this.proxy, s = ae(e) ? e.includes(".") ? io(a, e) : () => a[e] : e.bind(a, a);
  let o;
  N(t) ? o = t : (o = t.handler, n = t);
  const i = on(this), r = oo(s, o.bind(a), n);
  return i(), r;
}
function io(e, t) {
  const n = t.split(".");
  return () => {
    let a = e;
    for (let s = 0; s < n.length && a; s++)
      a = a[n[s]];
    return a;
  };
}
const Di = /* @__PURE__ */ Symbol("_vte"), Dn = (e) => e.__isTeleport, Jn = /* @__PURE__ */ Symbol("_leaveCb");
function Ni(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== Fe) {
        t = n;
        break;
      }
  }
  return t;
}
function ro(e) {
  if (!Ea(e))
    return Dn(e.type) && e.children ? Ni(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && N(n.default))
      return n.default();
  }
}
function $t(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    $t(
      Dn(n.type) && ro(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const a = n.isHydrating ? n.pendingBranch : n.activeBranch;
      a && $t(a, t.clone(a));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === Q && L(e.children)) {
    const n = mo(e.children, !1);
    n && $t(n, t);
  }
}
function pa(e) {
  if (e.component)
    return pa(e.component.subTree);
  if (e.type === Q) {
    const t = L(e.children) && mo(e.children, !1);
    return t ? pa(t) : void 0;
  }
  if (e.type !== Fe)
    return e;
}
// @__NO_SIDE_EFFECTS__
function ut(e, t) {
  return N(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    re({ name: e.name }, t, { setup: e })
  ) : e;
}
function lo(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Ja(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Vn = /* @__PURE__ */ new WeakMap();
function qt(e, t, n, a, s = !1) {
  if (L(e)) {
    e.forEach(
      (C, q) => qt(
        C,
        t && (L(t) ? t[q] : t),
        n,
        a,
        s
      )
    );
    return;
  }
  if (Wt(a) && !s) {
    a.shapeFlag & 512 && a.type.__asyncResolved && a.component.subTree.component && qt(e, t, n, a.component.subTree);
    return;
  }
  const o = a.shapeFlag & 4 ? Ha(a.component) : a.el, i = s ? null : o, { i: r, r: l } = e, d = t && t.r, u = r.refs === ee ? r.refs = {} : r.refs, f = r.setupState, m = /* @__PURE__ */ W(f), k = f === ee ? Ps : (C) => Ja(u, C) ? !1 : $(m, C), F = (C, q) => !(q && Ja(u, q));
  if (d != null && d !== l) {
    if (es(t), ae(d))
      u[d] = null, k(d) && (f[d] = null);
    else if (/* @__PURE__ */ he(d)) {
      const C = t;
      F(d, C.k) && (d.value = null), C.k && (u[C.k] = null);
    }
  }
  if (N(l))
    sn(l, r, 12, [i, u]);
  else {
    const C = ae(l), q = /* @__PURE__ */ he(l);
    if (C || q) {
      const B = () => {
        if (e.f) {
          const y = C ? k(l) ? f[l] : u[l] : F() || !e.k ? l.value : u[e.k];
          if (s)
            L(y) && xa(y, o);
          else if (L(y))
            y.includes(o) || y.push(o);
          else if (C)
            u[l] = [o], k(l) && (f[l] = u[l]);
          else {
            const O = [o];
            F(l, e.k) && (l.value = O), e.k && (u[e.k] = O);
          }
        } else C ? (u[l] = i, k(l) && (f[l] = i)) : q && (F(l, e.k) && (l.value = i), e.k && (u[e.k] = i));
      };
      if (i) {
        const y = () => {
          B(), Vn.delete(e);
        };
        y.id = -1, Vn.set(e, y), ge(y, n);
      } else
        es(e), B();
    }
  }
}
function es(e) {
  const t = Vn.get(e);
  t && (t.flags |= 8, Vn.delete(e));
}
Rn().requestIdleCallback;
Rn().cancelIdleCallback;
const Wt = (e) => !!e.type.__asyncLoader, Ea = (e) => e.type.__isKeepAlive;
function Bi(e, t) {
  co(e, "a", t);
}
function zi(e, t) {
  co(e, "da", t);
}
function co(e, t, n = we) {
  const a = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (Yt(t, a, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      Ea(s.parent.vnode) && $i(a, t, n, s), s = s.parent;
  }
}
function $i(e, t, n, a) {
  const s = Yt(
    t,
    e,
    a,
    !0
    /* prepend */
  ), o = Yt(
    "um",
    () => xa(a[t], s),
    n
  );
  o.flags = 16;
}
function Yt(e, t, n = we, a = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), o = t.__weh || (t.__weh = (...i) => {
      Xe();
      const r = on(n), l = Re(t, n, e, i);
      return r(), je(), l;
    });
    return a ? s.unshift(o) : s.push(o), o;
  }
}
const tt = (e) => (t, n = we) => {
  (!an || e === "sp") && Yt(e, (...a) => t(...a), n);
}, qi = tt("bm"), Wi = tt("m"), Xi = tt(
  "bu"
), ji = tt("u"), Gi = tt(
  "bum"
), Ki = tt("um"), Qi = tt(
  "sp"
), Zi = tt("rtg"), Yi = tt("rtc");
function Ji(e, t = we) {
  Yt("ec", e, t);
}
const er = /* @__PURE__ */ Symbol.for("v-ndc");
function ve(e, t, n, a) {
  let s;
  const o = n, i = L(e);
  if (i || ae(e)) {
    const r = i && /* @__PURE__ */ lt(e);
    let l = !1, d = !1;
    r && (l = !/* @__PURE__ */ ke(e), d = /* @__PURE__ */ Ge(e), e = Ln(e)), s = new Array(e.length);
    for (let u = 0, f = e.length; u < f; u++)
      s[u] = t(
        l ? d ? ct(Me(e[u])) : Me(e[u]) : e[u],
        u,
        void 0,
        o
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      s = [];
    else {
      s = new Array(e);
      for (let r = 0; r < e; r++)
        s[r] = t(r + 1, r, void 0, o);
    }
  else if (X(e))
    if (e[Symbol.iterator])
      s = Array.from(
        e,
        (r, l) => t(r, l, void 0, o)
      );
    else {
      const r = Object.keys(e);
      s = new Array(r.length);
      for (let l = 0, d = r.length; l < d; l++) {
        const u = r[l];
        s[l] = t(e[u], u, l, o);
      }
    }
  else
    s = [];
  return s;
}
const ma = (e) => e ? Ro(e) ? Ha(e) : ma(e.parent) : null, Xt = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ re(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => ma(e.parent),
    $root: (e) => ma(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => fo(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Ca(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Ti.bind(e.proxy)),
    $watch: (e) => Ii.bind(e)
  })
), ea = (e, t) => e !== ee && !e.__isScriptSetup && $(e, t), tr = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: a, data: s, props: o, accessCache: i, type: r, appContext: l } = e;
    if (t[0] !== "$") {
      const m = i[t];
      if (m !== void 0)
        switch (m) {
          case 1:
            return a[t];
          case 2:
            return s[t];
          case 4:
            return n[t];
          case 3:
            return o[t];
        }
      else {
        if (ea(a, t))
          return i[t] = 1, a[t];
        if (s !== ee && $(s, t))
          return i[t] = 2, s[t];
        if ($(o, t))
          return i[t] = 3, o[t];
        if (n !== ee && $(n, t))
          return i[t] = 4, n[t];
        ga && (i[t] = 0);
      }
    }
    const d = Xt[t];
    let u, f;
    if (d)
      return t === "$attrs" && fe(e.attrs, "get", ""), d(e);
    if (
      // css module (injected by vue-loader)
      (u = r.__cssModules) && (u = u[t])
    )
      return u;
    if (n !== ee && $(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      f = l.config.globalProperties, $(f, t)
    )
      return f[t];
  },
  set({ _: e }, t, n) {
    const { data: a, setupState: s, ctx: o } = e;
    return ea(s, t) ? (s[t] = n, !0) : a !== ee && $(a, t) ? (a[t] = n, !0) : $(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: a, appContext: s, props: o, type: i }
  }, r) {
    let l;
    return !!(n[r] || e !== ee && r[0] !== "$" && $(e, r) || ea(t, r) || $(o, r) || $(a, r) || $(Xt, r) || $(s.config.globalProperties, r) || (l = i.__cssModules) && l[r]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : $(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function ts(e) {
  return L(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let ga = !0;
function nr(e) {
  const t = fo(e), n = e.proxy, a = e.ctx;
  ga = !1, t.beforeCreate && ns(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: o,
    methods: i,
    watch: r,
    provide: l,
    inject: d,
    // lifecycle
    created: u,
    beforeMount: f,
    mounted: m,
    beforeUpdate: k,
    updated: F,
    activated: C,
    deactivated: q,
    beforeDestroy: B,
    beforeUnmount: y,
    destroyed: O,
    unmounted: T,
    render: ne,
    renderTracked: _e,
    renderTriggered: le,
    errorCaptured: ye,
    serverPrefetch: xt,
    // public API
    expose: Ke,
    inheritAttrs: dt,
    // assets
    components: at,
    directives: rn,
    filters: zn
  } = t;
  if (d && ar(d, a, null), i)
    for (const te in i) {
      const Z = i[te];
      N(Z) && (a[te] = Z.bind(n));
    }
  if (s) {
    const te = s.call(n, n);
    X(te) && (e.data = /* @__PURE__ */ Un(te));
  }
  if (ga = !0, o)
    for (const te in o) {
      const Z = o[te], ft = N(Z) ? Z.bind(n, n) : N(Z.get) ? Z.get.bind(n, n) : qe, ln = !N(Z) && N(Z.set) ? Z.set.bind(n) : qe, ht = ie({
        get: ft,
        set: ln
      });
      Object.defineProperty(a, te, {
        enumerable: !0,
        configurable: !0,
        get: () => ht.value,
        set: (Pe) => ht.value = Pe
      });
    }
  if (r)
    for (const te in r)
      uo(r[te], a, n, te);
  if (l) {
    const te = N(l) ? l.call(n) : l;
    Reflect.ownKeys(te).forEach((Z) => {
      Hi(Z, te[Z]);
    });
  }
  u && ns(u, e, "c");
  function pe(te, Z) {
    L(Z) ? Z.forEach((ft) => te(ft.bind(n))) : Z && te(Z.bind(n));
  }
  if (pe(qi, f), pe(Wi, m), pe(Xi, k), pe(ji, F), pe(Bi, C), pe(zi, q), pe(Ji, ye), pe(Yi, _e), pe(Zi, le), pe(Gi, y), pe(Ki, T), pe(Qi, xt), L(Ke))
    if (Ke.length) {
      const te = e.exposed || (e.exposed = {});
      Ke.forEach((Z) => {
        Object.defineProperty(te, Z, {
          get: () => n[Z],
          set: (ft) => n[Z] = ft,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  ne && e.render === qe && (e.render = ne), dt != null && (e.inheritAttrs = dt), at && (e.components = at), rn && (e.directives = rn), xt && lo(e);
}
function ar(e, t, n = qe) {
  L(e) && (e = va(e));
  for (const a in e) {
    const s = e[a];
    let o;
    X(s) ? "default" in s ? o = Ae(
      s.from || a,
      s.default,
      !0
    ) : o = Ae(s.from || a) : o = Ae(s), /* @__PURE__ */ he(o) ? Object.defineProperty(t, a, {
      enumerable: !0,
      configurable: !0,
      get: () => o.value,
      set: (i) => o.value = i
    }) : t[a] = o;
  }
}
function ns(e, t, n) {
  Re(
    L(e) ? e.map((a) => a.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function uo(e, t, n, a) {
  let s = a.includes(".") ? io(n, a) : () => n[a];
  if (ae(e)) {
    const o = t[e];
    N(o) && Yn(s, o);
  } else if (N(e))
    Yn(s, e.bind(n));
  else if (X(e))
    if (L(e))
      e.forEach((o) => uo(o, t, n, a));
    else {
      const o = N(e.handler) ? e.handler.bind(n) : t[e.handler];
      N(o) && Yn(s, o, e);
    }
}
function fo(e) {
  const t = e.type, { mixins: n, extends: a } = t, {
    mixins: s,
    optionsCache: o,
    config: { optionMergeStrategies: i }
  } = e.appContext, r = o.get(t);
  let l;
  return r ? l = r : !s.length && !n && !a ? l = t : (l = {}, s.length && s.forEach(
    (d) => Sn(l, d, i, !0)
  ), Sn(l, t, i)), X(t) && o.set(t, l), l;
}
function Sn(e, t, n, a = !1) {
  const { mixins: s, extends: o } = t;
  o && Sn(e, o, n, !0), s && s.forEach(
    (i) => Sn(e, i, n, !0)
  );
  for (const i in t)
    if (!(a && i === "expose")) {
      const r = sr[i] || n && n[i];
      e[i] = r ? r(e[i], t[i]) : t[i];
    }
  return e;
}
const sr = {
  data: as,
  props: ss,
  emits: ss,
  // objects
  methods: Ut,
  computed: Ut,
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
  components: Ut,
  directives: Ut,
  // watch
  watch: ir,
  // provide / inject
  provide: as,
  inject: or
};
function as(e, t) {
  return t ? e ? function() {
    return re(
      N(e) ? e.call(this, this) : e,
      N(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function or(e, t) {
  return Ut(va(e), va(t));
}
function va(e) {
  if (L(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function me(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Ut(e, t) {
  return e ? re(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function ss(e, t) {
  return e ? L(e) && L(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : re(
    /* @__PURE__ */ Object.create(null),
    ts(e),
    ts(t ?? {})
  ) : t;
}
function ir(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = re(/* @__PURE__ */ Object.create(null), e);
  for (const a in t)
    n[a] = me(e[a], t[a]);
  return n;
}
function ho() {
  return {
    app: null,
    config: {
      isNativeTag: Ps,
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
let rr = 0;
function lr(e, t) {
  return function(a, s = null) {
    N(a) || (a = re({}, a)), s != null && !X(s) && (s = null);
    const o = ho(), i = /* @__PURE__ */ new WeakSet(), r = [];
    let l = !1;
    const d = o.app = {
      _uid: rr++,
      _component: a,
      _props: s,
      _container: null,
      _context: o,
      _instance: null,
      version: Br,
      get config() {
        return o.config;
      },
      set config(u) {
      },
      use(u, ...f) {
        return i.has(u) || (u && N(u.install) ? (i.add(u), u.install(d, ...f)) : N(u) && (i.add(u), u(d, ...f))), d;
      },
      mixin(u) {
        return o.mixins.includes(u) || o.mixins.push(u), d;
      },
      component(u, f) {
        return f ? (o.components[u] = f, d) : o.components[u];
      },
      directive(u, f) {
        return f ? (o.directives[u] = f, d) : o.directives[u];
      },
      mount(u, f, m) {
        if (!l) {
          const k = d._ceVNode || I(a, s);
          return k.appContext = o, m === !0 ? m = "svg" : m === !1 && (m = void 0), e(k, u, m), l = !0, d._container = u, u.__vue_app__ = d, Ha(k.component);
        }
      },
      onUnmount(u) {
        r.push(u);
      },
      unmount() {
        l && (Re(
          r,
          d._instance,
          16
        ), e(null, d._container), delete d._container.__vue_app__);
      },
      provide(u, f) {
        return o.provides[u] = f, d;
      },
      runWithContext(u) {
        const f = At;
        At = d;
        try {
          return u();
        } finally {
          At = f;
        }
      }
    };
    return d;
  };
}
let At = null;
const cr = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Ce(t)}Modifiers`] || e[`${yt(t)}Modifiers`];
function ur(e, t, ...n) {
  if (e.isUnmounted) return;
  const a = e.vnode.props || ee;
  let s = n;
  const o = t.startsWith("update:"), i = o && cr(a, t.slice(7));
  i && (i.trim && (s = n.map((u) => ae(u) ? u.trim() : u)), i.number && (s = s.map(jo)));
  let r, l = a[r = qn(t)] || // also try camelCase event handler (#2249)
  a[r = qn(Ce(t))];
  !l && o && (l = a[r = qn(yt(t))]), l && Re(
    l,
    e,
    6,
    s
  );
  const d = a[r + "Once"];
  if (d) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[r])
      return;
    e.emitted[r] = !0, Re(
      d,
      e,
      6,
      s
    );
  }
}
const dr = /* @__PURE__ */ new WeakMap();
function po(e, t, n = !1) {
  const a = n ? dr : t.emitsCache, s = a.get(e);
  if (s !== void 0)
    return s;
  const o = e.emits;
  let i = {}, r = !1;
  if (!N(e)) {
    const l = (d) => {
      const u = po(d, t, !0);
      u && (r = !0, re(i, u));
    };
    !n && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !o && !r ? (X(e) && a.set(e, null), null) : (L(o) ? o.forEach((l) => i[l] = null) : re(i, o), X(e) && a.set(e, i), i);
}
function Nn(e, t) {
  return !e || !Tn(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), $(e, t[0].toLowerCase() + t.slice(1)) || $(e, yt(t)) || $(e, t));
}
function os(e) {
  const {
    type: t,
    vnode: n,
    proxy: a,
    withProxy: s,
    propsOptions: [o],
    slots: i,
    attrs: r,
    emit: l,
    render: d,
    renderCache: u,
    props: f,
    data: m,
    setupState: k,
    ctx: F,
    inheritAttrs: C
  } = e, q = xn(e);
  let B, y;
  try {
    if (n.shapeFlag & 4) {
      const T = s || a, ne = T;
      B = Ne(
        d.call(
          ne,
          T,
          u,
          f,
          k,
          m,
          F
        )
      ), y = r;
    } else {
      const T = t;
      B = Ne(
        T.length > 1 ? T(
          f,
          { attrs: r, slots: i, emit: l }
        ) : T(
          f,
          null
        )
      ), y = t.props ? r : fr(r);
    }
  } catch (T) {
    wt.length = 0, In(T, e, 1), B = I(Fe);
  }
  let O = B;
  if (y && C !== !1) {
    const T = Object.keys(y), { shapeFlag: ne } = O;
    T.length && ne & 7 && (o && T.some(Cn) && (y = hr(
      y,
      o
    )), O = Pt(O, y, !1, !0));
  }
  if (n.dirs && (O = Pt(O, null, !1, !0), O.dirs = O.dirs ? O.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const T = Dn(O.type) && ro(O) || O;
    $t(T, n.transition);
  }
  return B = O, xn(q), B;
}
function mo(e, t = !0) {
  let n;
  for (let a = 0; a < e.length; a++) {
    const s = e[a];
    if (tn(s)) {
      if (s.type !== Fe || s.children === "v-if") {
        if (n)
          return;
        n = s;
      }
    } else
      return;
  }
  return n;
}
const fr = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Tn(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, hr = (e, t) => {
  const n = {};
  for (const a in e)
    (!Cn(a) || !(a.slice(9) in t)) && (n[a] = e[a]);
  return n;
};
function pr(e, t, n) {
  const { props: a, children: s, component: o } = e, { props: i, children: r, patchFlag: l } = t, d = o.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return a ? is(a, i, d) : !!i;
    if (l & 8) {
      const u = t.dynamicProps;
      for (let f = 0; f < u.length; f++) {
        const m = u[f];
        if (go(i, a, m) && !Nn(d, m))
          return !0;
      }
    }
  } else
    return (s || r) && (!r || !r.$stable) ? !0 : a === i ? !1 : a ? i ? is(a, i, d) : !0 : !!i;
  return !1;
}
function is(e, t, n) {
  const a = Object.keys(t);
  if (a.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < a.length; s++) {
    const o = a[s];
    if (!$(e, o) || go(t, e, o) && !Nn(n, o))
      return !0;
  }
  return !1;
}
function go(e, t, n) {
  const a = e[n], s = t[n];
  return n === "style" && X(a) && X(s) ? !Hn(a, s) : a !== s;
}
function mr({ vnode: e, parent: t, suspense: n }, a) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = a, e = s), s === e)
      (e = t.vnode).el = a, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = a);
}
const vo = {}, bo = () => Object.create(vo), wo = (e) => Object.getPrototypeOf(e) === vo;
function gr(e, t, n, a = !1) {
  const s = {}, o = bo();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), _o(e, t, s, o);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = a ? s : /* @__PURE__ */ _i(s) : e.type.props ? e.props = s : e.props = o, e.attrs = o;
}
function vr(e, t, n, a) {
  const {
    props: s,
    attrs: o,
    vnode: { patchFlag: i }
  } = e, r = /* @__PURE__ */ W(s), [l] = e.propsOptions;
  let d = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (a || i > 0) && !(i & 16)
  ) {
    if (i & 8) {
      const u = e.vnode.dynamicProps;
      for (let f = 0; f < u.length; f++) {
        let m = u[f];
        if (Nn(e.emitsOptions, m))
          continue;
        const k = t[m];
        if (l)
          if ($(o, m))
            k !== o[m] && (o[m] = k, d = !0);
          else {
            const F = Ce(m);
            s[F] = ba(
              l,
              r,
              F,
              k,
              e,
              !1
            );
          }
        else
          k !== o[m] && (o[m] = k, d = !0);
      }
    }
  } else {
    _o(e, t, s, o) && (d = !0);
    let u;
    for (const f in r)
      (!t || // for camelCase
      !$(t, f) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((u = yt(f)) === f || !$(t, u))) && (l ? n && // for camelCase
      (n[f] !== void 0 || // for kebab-case
      n[u] !== void 0) && (s[f] = ba(
        l,
        r,
        f,
        void 0,
        e,
        !0
      )) : delete s[f]);
    if (o !== r)
      for (const f in o)
        (!t || !$(t, f)) && (delete o[f], d = !0);
  }
  d && et(e.attrs, "set", "");
}
function _o(e, t, n, a) {
  const [s, o] = e.propsOptions;
  let i = !1, r;
  if (t)
    for (let l in t) {
      if (Nt(l))
        continue;
      const d = t[l];
      let u;
      s && $(s, u = Ce(l)) ? !o || !o.includes(u) ? n[u] = d : (r || (r = {}))[u] = d : Nn(e.emitsOptions, l) || (!(l in a) || d !== a[l]) && (a[l] = d, i = !0);
    }
  if (o) {
    const l = /* @__PURE__ */ W(n), d = r || ee;
    for (let u = 0; u < o.length; u++) {
      const f = o[u];
      n[f] = ba(
        s,
        l,
        f,
        d[f],
        e,
        !$(d, f)
      );
    }
  }
  return i;
}
function ba(e, t, n, a, s, o) {
  const i = e[n];
  if (i != null) {
    const r = $(i, "default");
    if (r && a === void 0) {
      const l = i.default;
      if (i.type !== Function && !i.skipFactory && N(l)) {
        const { propsDefaults: d } = s;
        if (n in d)
          a = d[n];
        else {
          const u = on(s);
          a = d[n] = l.call(
            null,
            t
          ), u();
        }
      } else
        a = l;
      s.ce && s.ce._setProp(n, a);
    }
    i[
      0
      /* shouldCast */
    ] && (o && !r ? a = !1 : i[
      1
      /* shouldCastTrue */
    ] && (a === "" || a === yt(n)) && (a = !0));
  }
  return a;
}
const br = /* @__PURE__ */ new WeakMap();
function yo(e, t, n = !1) {
  const a = n ? br : t.propsCache, s = a.get(e);
  if (s)
    return s;
  const o = e.props, i = {}, r = [];
  let l = !1;
  if (!N(e)) {
    const u = (f) => {
      l = !0;
      const [m, k] = yo(f, t, !0);
      re(i, m), k && r.push(...k);
    };
    !n && t.mixins.length && t.mixins.forEach(u), e.extends && u(e.extends), e.mixins && e.mixins.forEach(u);
  }
  if (!o && !l)
    return X(e) && a.set(e, vt), vt;
  if (L(o))
    for (let u = 0; u < o.length; u++) {
      const f = Ce(o[u]);
      rs(f) && (i[f] = ee);
    }
  else if (o)
    for (const u in o) {
      const f = Ce(u);
      if (rs(f)) {
        const m = o[u], k = i[f] = L(m) || N(m) ? { type: m } : re({}, m), F = k.type;
        let C = !1, q = !0;
        if (L(F))
          for (let B = 0; B < F.length; ++B) {
            const y = F[B], O = N(y) && y.name;
            if (O === "Boolean") {
              C = !0;
              break;
            } else O === "String" && (q = !1);
          }
        else
          C = N(F) && F.name === "Boolean";
        k[
          0
          /* shouldCast */
        ] = C, k[
          1
          /* shouldCastTrue */
        ] = q, (C || $(k, "default")) && r.push(f);
      }
    }
  const d = [i, r];
  return X(e) && a.set(e, d), d;
}
function rs(e) {
  return e[0] !== "$" && !Nt(e);
}
const Ra = (e) => e === "_" || e === "_ctx" || e === "$stable", Fa = (e) => L(e) ? e.map(Ne) : [Ne(e)], wr = (e, t, n) => {
  if (t._n)
    return t;
  const a = Fi((...s) => Fa(t(...s)), n);
  return a._c = !1, a;
}, xo = (e, t, n) => {
  const a = e._ctx;
  for (const s in e) {
    if (Ra(s)) continue;
    const o = e[s];
    if (N(o))
      t[s] = wr(s, o, a);
    else if (o != null) {
      const i = Fa(o);
      t[s] = () => i;
    }
  }
}, Vo = (e, t) => {
  const n = Fa(t);
  e.slots.default = () => n;
}, So = (e, t, n) => {
  for (const a in t)
    (n || !Ra(a)) && (e[a] = t[a]);
}, _r = (e, t, n) => {
  const a = e.slots = bo();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (So(a, t, n), n && Rs(a, "_", s, !0)) : xo(t, a);
  } else t && Vo(e, t);
}, yr = (e, t, n) => {
  const { vnode: a, slots: s } = e;
  let o = !0, i = ee;
  if (a.shapeFlag & 32) {
    const r = t._;
    r ? n && r === 1 ? o = !1 : So(s, t, n) : (o = !t.$stable, xo(t, s)), i = t;
  } else t && (Vo(e, t), i = { default: 1 });
  if (o)
    for (const r in s)
      !Ra(r) && i[r] == null && delete s[r];
}, ge = Mr;
function xr(e) {
  return Vr(e);
}
function Vr(e, t) {
  const n = Rn();
  n.__VUE__ = !0;
  const {
    insert: a,
    remove: s,
    patchProp: o,
    createElement: i,
    createText: r,
    createComment: l,
    setText: d,
    setElementText: u,
    parentNode: f,
    nextSibling: m,
    setScopeId: k = qe,
    insertStaticContent: F
  } = e, C = (c, h, p, _ = null, g = null, b = null, M = void 0, A = null, S = !!h.dynamicChildren) => {
    if (c === h)
      return;
    c && !Rt(c, h) && (_ = cn(c), Pe(c, g, b, !0), c = null), h.patchFlag === -2 && (S = !1, h.dynamicChildren = null), h.dynamicChildren && c && c.dynamicChildren && c.dynamicChildren.hasOnce && (h.dynamicChildren === vt && (h.dynamicChildren = []), h.dynamicChildren.hasOnce = !0);
    const { type: v, ref: E, shapeFlag: P } = h;
    switch (v) {
      case Bn:
        q(c, h, p, _);
        break;
      case Fe:
        B(c, h, p, _);
        break;
      case na:
        c == null && y(h, p, _, M);
        break;
      case Q:
        at(
          c,
          h,
          p,
          _,
          g,
          b,
          M,
          A,
          S
        );
        break;
      default:
        P & 1 ? ne(
          c,
          h,
          p,
          _,
          g,
          b,
          M,
          A,
          S
        ) : P & 6 ? rn(
          c,
          h,
          p,
          _,
          g,
          b,
          M,
          A,
          S
        ) : (P & 64 || P & 128) && v.process(
          c,
          h,
          p,
          _,
          g,
          b,
          M,
          A,
          S,
          Ct
        );
    }
    E != null && g ? qt(E, c && c.ref, b, h || c, !h) : E == null && c && c.ref != null && qt(c.ref, null, b, c, !0);
  }, q = (c, h, p, _) => {
    if (c == null)
      a(
        h.el = r(h.children),
        p,
        _
      );
    else {
      const g = h.el = c.el;
      h.children !== c.children && d(g, h.children);
    }
  }, B = (c, h, p, _) => {
    c == null ? a(
      h.el = l(h.children || ""),
      p,
      _
    ) : h.el = c.el;
  }, y = (c, h, p, _) => {
    [c.el, c.anchor] = F(
      c.children,
      h,
      p,
      _,
      c.el,
      c.anchor
    );
  }, O = ({ el: c, anchor: h }, p, _) => {
    let g;
    for (; c && c !== h; )
      g = m(c), a(c, p, _), c = g;
    a(h, p, _);
  }, T = ({ el: c, anchor: h }) => {
    let p;
    for (; c && c !== h; )
      p = m(c), s(c), c = p;
    s(h);
  }, ne = (c, h, p, _, g, b, M, A, S) => {
    if (h.type === "svg" ? M = "svg" : h.type === "math" && (M = "mathml"), c == null)
      _e(
        h,
        p,
        _,
        g,
        b,
        M,
        A,
        S
      );
    else {
      const v = c.el && c.el._isVueCE ? c.el : null;
      try {
        v && v._beginPatch(), xt(
          c,
          h,
          g,
          b,
          M,
          A,
          S
        );
      } finally {
        v && v._endPatch();
      }
    }
  }, _e = (c, h, p, _, g, b, M, A) => {
    let S, v;
    const { props: E, shapeFlag: P, transition: R, dirs: U } = c;
    if (S = c.el = i(
      c.type,
      b,
      E && E.is,
      E
    ), P & 8 ? u(S, c.children) : P & 16 && ye(
      c.children,
      S,
      null,
      _,
      g,
      ta(c, b),
      M,
      A
    ), U && pt(c, null, _, "created"), le(S, c, c.scopeId, M, _), E) {
      for (const K in E)
        K !== "value" && !Nt(K) && o(S, K, null, E[K], b, _);
      "value" in E && o(S, "value", null, E.value, b), (v = E.onVnodeBeforeMount) && Ue(v, _, c);
    }
    U && pt(c, null, _, "beforeMount");
    const z = Sr(g, R);
    z ? R.beforeEnter(S) : R && !R.persisted && (S[Ar] = !0), a(S, h, p), ((v = E && E.onVnodeMounted) || z || U) && ge(() => {
      try {
        v && Ue(v, _, c), z && R.enter(S), U && pt(c, null, _, "mounted");
      } finally {
      }
    }, g);
  }, le = (c, h, p, _, g) => {
    if (p && k(c, p), _)
      for (let b = 0; b < _.length; b++)
        k(c, _[b]);
    if (g) {
      let b = g.subTree;
      if (h === b || Mo(b.type) && (b.ssContent === h || b.ssFallback === h)) {
        const M = g.vnode;
        le(
          c,
          M,
          M.scopeId,
          M.slotScopeIds,
          g.parent
        );
      }
    }
  }, ye = (c, h, p, _, g, b, M, A, S = 0) => {
    for (let v = S; v < c.length; v++) {
      const E = c[v] = A ? Je(c[v]) : Ne(c[v]);
      C(
        null,
        E,
        h,
        p,
        _,
        g,
        b,
        M,
        A
      );
    }
  }, xt = (c, h, p, _, g, b, M) => {
    const A = h.el = c.el;
    let { patchFlag: S, dynamicChildren: v, dirs: E } = h;
    S |= c.patchFlag & 16;
    const P = c.props || ee, R = h.props || ee;
    let U;
    if (p && mt(p, !1), (U = R.onVnodeBeforeUpdate) && Ue(U, p, h, c), E && pt(h, c, p, "beforeUpdate"), p && mt(p, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    v && (!c.dynamicChildren || c.dynamicChildren.length !== v.length) && (S = 0, M = !1, v = null), (P.innerHTML && R.innerHTML == null || P.textContent && R.textContent == null) && u(A, ""), v ? Ke(
      c.dynamicChildren,
      v,
      A,
      p,
      _,
      ta(h, g),
      b
    ) : M || Z(
      c,
      h,
      A,
      null,
      p,
      _,
      ta(h, g),
      b,
      !1
    ), S > 0) {
      if (S & 16)
        dt(A, P, R, p, g);
      else if (S & 2 && P.class !== R.class && o(A, "class", null, R.class, g), S & 4 && o(A, "style", P.style, R.style, g), S & 8) {
        const z = h.dynamicProps;
        for (let K = 0; K < z.length; K++) {
          const j = z[K], oe = P[j], ce = R[j];
          (ce !== oe || j === "value") && o(A, j, oe, ce, g, p);
        }
      }
      S & 1 && c.children !== h.children && u(A, h.children);
    } else !M && v == null && dt(A, P, R, p, g);
    ((U = R.onVnodeUpdated) || E) && ge(() => {
      U && Ue(U, p, h, c), E && pt(h, c, p, "updated");
    }, _);
  }, Ke = (c, h, p, _, g, b, M) => {
    for (let A = 0; A < h.length; A++) {
      const S = c[A], v = h[A], E = S.el || jt(S), P = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        E && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (S.type === Q || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Rt(S, v) || // - In the case of a component, it could contain anything.
        S.shapeFlag & 198) ? f(E) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          p
        )
      );
      C(
        S,
        v,
        P,
        null,
        _,
        g,
        b,
        M,
        !0
      );
    }
  }, dt = (c, h, p, _, g) => {
    if (h !== p) {
      if (h !== ee)
        for (const b in h)
          !Nt(b) && !(b in p) && o(
            c,
            b,
            h[b],
            null,
            g,
            _
          );
      for (const b in p) {
        if (Nt(b)) continue;
        const M = p[b], A = h[b];
        M !== A && b !== "value" && o(c, b, A, M, g, _);
      }
      "value" in p && o(c, "value", h.value, p.value, g);
    }
  }, at = (c, h, p, _, g, b, M, A, S) => {
    const v = h.el = c ? c.el : r(""), E = h.anchor = c ? c.anchor : r("");
    let { patchFlag: P, dynamicChildren: R, slotScopeIds: U } = h;
    U && (A = A ? A.concat(U) : U), c == null ? (a(v, p, _), a(E, p, _), ye(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      h.children || [],
      p,
      E,
      g,
      b,
      M,
      A,
      S
    )) : P > 0 && P & 64 && R && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    c.dynamicChildren && c.dynamicChildren.length === R.length ? (Ke(
      c.dynamicChildren,
      R,
      p,
      g,
      b,
      M,
      A
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (h.key != null || g && h === g.subTree) && ko(
      c,
      h,
      !0
      /* shallow */
    )) : Z(
      c,
      h,
      p,
      E,
      g,
      b,
      M,
      A,
      S
    );
  }, rn = (c, h, p, _, g, b, M, A, S) => {
    h.slotScopeIds = A, c == null ? h.shapeFlag & 512 ? g.ctx.activate(
      h,
      p,
      _,
      M,
      S
    ) : zn(
      h,
      p,
      _,
      g,
      b,
      M,
      S
    ) : Ia(c, h, S);
  }, zn = (c, h, p, _, g, b, M) => {
    const A = c.component = Rr(
      c,
      _,
      g
    );
    if (Ea(c) && (A.ctx.renderer = Ct), Hr(A, !1, M), A.asyncDep) {
      if (g && g.registerDep(
        A,
        pe,
        M,
        b
      ), !c.el) {
        const S = A.subTree = I(Fe);
        B(null, S, h, p), c.placeholder = S.el;
      }
    } else
      pe(
        A,
        c,
        h,
        p,
        g,
        b,
        M
      );
  }, Ia = (c, h, p) => {
    const _ = h.component = c.component;
    if (pr(c, h, p))
      if (_.asyncDep && !_.asyncResolved) {
        h.el = c.el, h.placeholder = c.placeholder, te(_, h, p);
        return;
      } else
        _.next = h, _.update();
    else
      h.el = c.el, h.placeholder = c.placeholder, _.vnode = h;
  }, pe = (c, h, p, _, g, b, M) => {
    const A = () => {
      if (c.isMounted) {
        let { next: P, bu: R, u: U, parent: z, vnode: K } = c;
        {
          const He = Ao(c);
          if (He) {
            P && (P.el = K.el, te(c, P, M)), He.asyncDep.then(() => {
              const Qe = () => {
                c.job.flags & 8 || (g && g.pendingBranch ? ge(Qe, g) : v());
              };
              Qe.flags = 48, ge(Qe, g);
            });
            return;
          }
        }
        let j = P, oe;
        mt(c, !1), P ? (P.el = K.el, te(c, P, M)) : P = K, R && Wn(R), (oe = P.props && P.props.onVnodeBeforeUpdate) && Ue(oe, z, P, K), mt(c, !0);
        const ce = os(c), Oe = c.subTree;
        c.subTree = ce, C(
          Oe,
          ce,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          f(
            Oe.el || jt(Oe)
          ),
          // anchor may have changed if it's in a fragment
          cn(Oe),
          c,
          g,
          b
        ), P.el = ce.el, j === null && mr(c, ce.el), U && ge(U, g), (oe = P.props && P.props.onVnodeUpdated) && ge(
          () => Ue(oe, z, P, K),
          g
        );
      } else {
        let P;
        const { el: R, props: U } = h, { bm: z, m: K, parent: j, root: oe, type: ce } = c, Oe = Wt(h);
        mt(c, !1), z && Wn(z), !Oe && (P = U && U.onVnodeBeforeMount) && Ue(P, j, h), mt(c, !0);
        {
          oe.ce && oe.ce._hasShadowRoot() && oe.ce._injectChildStyle(
            ce,
            c.parent ? c.parent.type : void 0
          );
          const He = c.subTree = os(c);
          C(
            null,
            He,
            p,
            _,
            c,
            g,
            b
          ), h.el = He.el;
        }
        if (K && ge(K, g), !Oe && (P = U && U.onVnodeMounted)) {
          const He = h;
          ge(
            () => Ue(P, j, He),
            g
          );
        }
        (h.shapeFlag & 256 || j && Wt(j.vnode) && j.vnode.shapeFlag & 256) && c.a && ge(c.a, g), c.isMounted = !0, h = p = _ = null;
      }
    };
    c.scope.on();
    const S = c.effect = new Us(A);
    c.scope.off();
    const v = c.update = S.run.bind(S), E = c.job = S.runIfDirty.bind(S);
    E.i = c, E.id = c.uid, S.scheduler = () => Ca(E), mt(c, !0), v();
  }, te = (c, h, p) => {
    h.component = c;
    const _ = c.vnode.props;
    c.vnode = h, c.next = null, vr(c, h.props, _, p), yr(c, h.children, p), Xe(), to(c), je();
  }, Z = (c, h, p, _, g, b, M, A, S = !1) => {
    const v = c && c.children, E = c ? c.shapeFlag : 0, P = h.children, { patchFlag: R, shapeFlag: U } = h;
    if (R > 0) {
      if (R & 128) {
        ln(
          v,
          P,
          p,
          _,
          g,
          b,
          M,
          A,
          S
        );
        return;
      } else if (R & 256) {
        ft(
          v,
          P,
          p,
          _,
          g,
          b,
          M,
          A,
          S
        );
        return;
      }
    }
    U & 8 ? (E & 16 && Tt(v, g, b), P !== v && u(p, P)) : E & 16 ? U & 16 ? ln(
      v,
      P,
      p,
      _,
      g,
      b,
      M,
      A,
      S
    ) : Tt(v, g, b, !0) : (E & 8 && u(p, ""), U & 16 && ye(
      P,
      p,
      _,
      g,
      b,
      M,
      A,
      S
    ));
  }, ft = (c, h, p, _, g, b, M, A, S) => {
    c = c || vt, h = h || vt;
    const v = c.length, E = h.length, P = Math.min(v, E);
    let R;
    for (R = 0; R < P; R++) {
      const U = h[R] = S ? Je(h[R]) : Ne(h[R]);
      C(
        c[R],
        U,
        p,
        null,
        g,
        b,
        M,
        A,
        S
      );
    }
    v > E ? Tt(
      c,
      g,
      b,
      !0,
      !1,
      P
    ) : ye(
      h,
      p,
      _,
      g,
      b,
      M,
      A,
      S,
      P
    );
  }, ln = (c, h, p, _, g, b, M, A, S) => {
    let v = 0;
    const E = h.length;
    let P = c.length - 1, R = E - 1;
    for (; v <= P && v <= R; ) {
      const U = c[v], z = h[v] = S ? Je(h[v]) : Ne(h[v]);
      if (Rt(U, z))
        C(
          U,
          z,
          p,
          null,
          g,
          b,
          M,
          A,
          S
        );
      else
        break;
      v++;
    }
    for (; v <= P && v <= R; ) {
      const U = c[P], z = h[R] = S ? Je(h[R]) : Ne(h[R]);
      if (Rt(U, z))
        C(
          U,
          z,
          p,
          null,
          g,
          b,
          M,
          A,
          S
        );
      else
        break;
      P--, R--;
    }
    if (v > P) {
      if (v <= R) {
        const U = R + 1, z = U < E ? h[U].el : _;
        for (; v <= R; )
          C(
            null,
            h[v] = S ? Je(h[v]) : Ne(h[v]),
            p,
            z,
            g,
            b,
            M,
            A,
            S
          ), v++;
      }
    } else if (v > R)
      for (; v <= P; )
        Pe(c[v], g, b, !0), v++;
    else {
      const U = v, z = v, K = /* @__PURE__ */ new Map();
      for (v = z; v <= R; v++) {
        const xe = h[v] = S ? Je(h[v]) : Ne(h[v]);
        xe.key != null && K.set(xe.key, v);
      }
      let j, oe = 0;
      const ce = R - z + 1;
      let Oe = !1, He = 0;
      const Qe = new Array(ce);
      for (v = 0; v < ce; v++) Qe[v] = 0;
      for (v = U; v <= P; v++) {
        const xe = c[v];
        if (oe >= ce) {
          Pe(xe, g, b, !0);
          continue;
        }
        let Le;
        if (xe.key != null)
          Le = K.get(xe.key);
        else
          for (j = z; j <= R; j++)
            if (Qe[j - z] === 0 && Rt(xe, h[j])) {
              Le = j;
              break;
            }
        Le === void 0 ? Pe(xe, g, b, !0) : (Qe[Le - z] = v + 1, Le >= He ? He = Le : Oe = !0, C(
          xe,
          h[Le],
          p,
          null,
          g,
          b,
          M,
          A,
          S
        ), oe++);
      }
      const za = Oe ? kr(Qe) : vt;
      for (j = za.length - 1, v = ce - 1; v >= 0; v--) {
        const xe = z + v, Le = h[xe], $a = h[xe + 1], qa = xe + 1 < E ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          $a.el || jt($a)
        ) : _;
        Qe[v] === 0 ? C(
          null,
          Le,
          p,
          qa,
          g,
          b,
          M,
          A,
          S
        ) : Oe && (j < 0 || v !== za[j] ? ht(Le, p, qa, 2) : j--);
      }
    }
  }, ht = (c, h, p, _, g = null) => {
    const { el: b, type: M, transition: A, children: S, shapeFlag: v } = c;
    if (v & 6) {
      ht(c.component.subTree, h, p, _);
      return;
    }
    if (v & 128) {
      c.suspense.move(h, p, _);
      return;
    }
    if (v & 64) {
      M.move(c, h, p, Ct);
      return;
    }
    if (M === Q) {
      a(b, h, p);
      for (let P = 0; P < S.length; P++)
        ht(S[P], h, p, _);
      a(c.anchor, h, p);
      return;
    }
    if (M === na) {
      O(c, h, p);
      return;
    }
    if (_ !== 2 && v & 1 && A)
      if (_ === 0)
        A.persisted && !b[Jn] ? a(b, h, p) : (A.beforeEnter(b), a(b, h, p), ge(() => A.enter(b), g));
      else {
        const { leave: P, delayLeave: R, afterLeave: U } = A, z = () => {
          c.ctx.isUnmounted ? s(b) : a(b, h, p);
        }, K = () => {
          const j = b._isLeaving || !!b[Jn];
          b._isLeaving && b[Jn](
            !0
            /* cancelled */
          ), A.persisted && !j ? z() : P(b, () => {
            z(), U && U();
          });
        };
        R ? R(b, z, K) : K();
      }
    else
      a(b, h, p);
  }, Pe = (c, h, p, _ = !1, g = !1) => {
    const {
      type: b,
      props: M,
      ref: A,
      children: S,
      dynamicChildren: v,
      shapeFlag: E,
      patchFlag: P,
      dirs: R,
      cacheIndex: U,
      memo: z
    } = c;
    if ((P === -2 || v && v.hasOnce) && (g = !1), A != null && (Xe(), qt(A, null, p, c, !0), je()), U != null && (!c.ctx || c.ctx === h) && (h.renderCache[U] = void 0), E & 256 && h.ctx.deactivate(c))
      return;
    const K = E & 1 && R, j = !Wt(c);
    let oe;
    if (j && (oe = M && M.onVnodeBeforeUnmount) && Ue(oe, h, c), E & 6)
      Do(c.component, p, _);
    else {
      if (E & 128) {
        c.suspense.unmount(p, _);
        return;
      }
      K && pt(c, null, h, "beforeUnmount"), E & 64 ? c.type.remove(
        c,
        h,
        p,
        Ct,
        _
      ) : v && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !v.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (b !== Q || P > 0 && P & 64) ? Tt(
        v,
        h,
        p,
        !1,
        !0
      ) : (b === Q && P & 384 || !g && E & 16) && Tt(S, h, p), _ && Da(c);
    }
    const ce = z != null && U == null;
    (j && (oe = M && M.onVnodeUnmounted) || K || ce) && ge(() => {
      oe && Ue(oe, h, c), K && pt(c, null, h, "unmounted"), ce && (c.el = null);
    }, p);
  }, Da = (c) => {
    const { type: h, el: p, anchor: _, transition: g } = c, b = h === Q;
    if (b && !g) {
      Na(p, _);
      return;
    }
    if (h === na) {
      T(c), g && !g.persisted && g.afterLeave && g.afterLeave();
      return;
    }
    const M = b ? pa(c) : c, A = () => {
      b ? f(p) && Na(p, _) : s(p), g && !g.persisted && g.afterLeave && g.afterLeave();
    };
    if (M && M.shapeFlag & 1 && g && !g.persisted) {
      const { leave: S, delayLeave: v } = g, E = M.el, P = () => S(E, A);
      v ? v(E, A, P) : P();
    } else
      A();
  }, Na = (c, h) => {
    let p;
    for (; c !== h; )
      p = m(c), s(c), c = p;
    s(h);
  }, Do = (c, h, p) => {
    const { bum: _, scope: g, job: b, subTree: M, um: A, m: S, a: v } = c;
    ls(S), ls(v), _ && Wn(_), g.stop(), b ? (b.flags |= 8, Pe(M, c, h, p)) : M && (M.transition = c.vnode.transition, Pe(M, c, h, p)), A && ge(A, h);
    const E = () => {
      c.isUnmounted = !0;
    };
    E.flags = 16, ge(E, h);
  }, Tt = (c, h, p, _ = !1, g = !1, b = 0) => {
    for (let M = b; M < c.length; M++)
      Pe(c[M], h, p, _, g);
  }, cn = (c) => {
    if (c.shapeFlag & 6)
      return cn(c.component.subTree);
    if (c.shapeFlag & 128)
      return c.suspense.next();
    const h = m(c.anchor || c.el), p = h && h[Di];
    return p ? m(p) : h;
  }, Ba = (c, h, p) => {
    const _ = c && h._vnode ? void 0 : c && c.component ? c.component.uid : Er();
    Ri(() => {
      c == null ? h._vnode && Pe(h._vnode, null, null, !0) : C(
        h._vnode || null,
        c,
        h,
        null,
        null,
        null,
        p
      ), h._vnode = c;
    }, _);
  }, Ct = {
    p: C,
    um: Pe,
    m: ht,
    r: Da,
    mt: zn,
    mc: ye,
    pc: Z,
    pbc: Ke,
    n: cn,
    o: e
  };
  return {
    render: Ba,
    hydrate: void 0,
    createApp: lr(Ba)
  };
}
function ta({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function mt({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Sr(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function ko(e, t, n = !1) {
  const a = e.children, s = t.children;
  if (L(a) && L(s))
    for (let o = 0; o < a.length; o++) {
      const i = a[o];
      let r = s[o];
      r.shapeFlag & 1 && !r.dynamicChildren && ((r.patchFlag <= 0 || r.patchFlag === 32) && (r = s[o] = Je(s[o]), r.el = i.el), !n && r.patchFlag !== -2 && ko(i, r)), r.type === Bn && (r.patchFlag === -1 && (r = s[o] = Je(r)), r.el = i.el), r.type === Fe && !r.el && (r.el = i.el);
    }
}
function kr(e) {
  const t = e.slice(), n = [0];
  let a, s, o, i, r;
  const l = e.length;
  for (a = 0; a < l; a++) {
    const d = e[a];
    if (d !== 0) {
      if (s = n[n.length - 1], e[s] < d) {
        t[a] = s, n.push(a);
        continue;
      }
      for (o = 0, i = n.length - 1; o < i; )
        r = o + i >> 1, e[n[r]] < d ? o = r + 1 : i = r;
      d < e[n[o]] && (o > 0 && (t[a] = n[o - 1]), n[o] = a);
    }
  }
  for (o = n.length, i = n[o - 1]; o-- > 0; )
    n[o] = i, i = t[i];
  return n;
}
function Ao(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Ao(t);
}
function ls(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function jt(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return jt(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? jt(n.activeBranch) : null;
}
const Mo = (e) => e.__isSuspense, Ar = /* @__PURE__ */ Symbol("_deferredEnter");
function Mr(e, t) {
  t && t.pendingBranch ? L(e) ? t.effects.push(...e) : t.effects.push(e) : Ei(e);
}
const Q = /* @__PURE__ */ Symbol.for("v-fgt"), Bn = /* @__PURE__ */ Symbol.for("v-txt"), Fe = /* @__PURE__ */ Symbol.for("v-cmt"), na = /* @__PURE__ */ Symbol.for("v-stc"), wt = [];
let Ve = null;
function H(e = !1) {
  wt.push(Ve = e ? null : []);
}
function Po() {
  wt.pop(), Ve = wt[wt.length - 1] || null;
}
let Jt = 1;
function kn(e, t = !1) {
  Jt += e, e < 0 && Ve && t && (Ve.hasOnce = !0);
}
function Oo(e) {
  return e.dynamicChildren = Jt > 0 ? Ve || vt : null, Po(), Jt > 0 && Ve && Ve.push(e), e;
}
function D(e, t, n, a, s, o) {
  return Oo(
    x(
      e,
      t,
      n,
      a,
      s,
      o,
      !0
    )
  );
}
function en(e, t, n, a, s) {
  return Oo(
    I(
      e,
      t,
      n,
      a,
      s,
      !0
    )
  );
}
function tn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Rt(e, t) {
  return e.type === t.type && e.key === t.key;
}
const To = ({ key: e }) => e ?? null, gn = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? ae(e) || /* @__PURE__ */ he(e) || N(e) ? { i: $e, r: e, k: t, f: !!n } : e : null);
function x(e, t = null, n = null, a = 0, s = null, o = e === Q ? 0 : 1, i = !1, r = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && To(t),
    ref: t && gn(t),
    scopeId: so,
    slotScopeIds: null,
    children: n,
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
    patchFlag: a,
    dynamicProps: s,
    dynamicChildren: null,
    appContext: null,
    ctx: $e
  };
  return r ? (Mn(l, n), o & 128 && e.normalize(l)) : n && (l.shapeFlag |= ae(n) ? 8 : 16), Jt > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Ve && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || o & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && Ve.push(l), l;
}
const I = Pr;
function Pr(e, t = null, n = null, a = 0, s = null, o = !1) {
  if ((!e || e === er) && (e = Fe), tn(e)) {
    const r = Pt(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    return n && Mn(r, n), Jt > 0 && !o && Ve && (r.shapeFlag & 6 ? Ve[Ve.indexOf(e)] = r : Ve.push(r)), r.patchFlag = -2, r;
  }
  if (Dr(e) && (e = e.__vccOpts), t) {
    t = Or(t);
    let { class: r, style: l } = t;
    r && !ae(r) && (t.class = _t(r)), X(l) && (/* @__PURE__ */ Ta(l) && !L(l) && (l = re({}, l)), t.style = Fn(l));
  }
  const i = ae(e) ? 1 : Mo(e) ? 128 : Dn(e) ? 64 : X(e) ? 4 : N(e) ? 2 : 0;
  return x(
    e,
    t,
    n,
    a,
    s,
    i,
    o,
    !0
  );
}
function Or(e) {
  return e ? /* @__PURE__ */ Ta(e) ? re({}, e) : wo(e) ? re({}, e[Ho] || e) : e : null;
}
function Pt(e, t, n = !1, a = !1) {
  const { props: s, ref: o, patchFlag: i, children: r, transition: l } = e, d = t ? Tr(s || {}, t) : s, u = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: d,
    key: d && To(d),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && o ? L(o) ? o.concat(gn(t)) : [o, gn(t)] : gn(t)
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
    patchFlag: t && e.type !== Q ? i === -1 ? 16 : i | 16 : i,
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
    ssContent: e.ssContent && Pt(e.ssContent),
    ssFallback: e.ssFallback && Pt(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return l && a && $t(
    u,
    l.clone(u)
  ), u;
}
function Co(e = " ", t = 0) {
  return I(Bn, null, e, t);
}
function An(e = "", t = !1) {
  return t ? (H(), en(Fe, null, e)) : I(Fe, null, e);
}
function Ne(e) {
  return e == null || typeof e == "boolean" ? I(Fe) : L(e) ? I(
    Q,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : tn(e) ? Je(e) : I(Bn, null, String(e));
}
function Je(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Pt(e);
}
function Mn(e, t) {
  let n = 0;
  const { shapeFlag: a } = e;
  if (t == null)
    t = null;
  else if (L(t))
    n = 16;
  else if (typeof t == "object")
    if (a & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), Mn(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !wo(t) ? t._ctx = $e : s === 3 && $e && ($e.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (N(t)) {
    if (a & 65) {
      Mn(e, { default: t });
      return;
    }
    t = { default: t, _ctx: $e }, n = 32;
  } else
    t = String(t), a & 64 ? (n = 16, t = [Co(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function Tr(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const a = e[n];
    for (const s in a)
      if (s === "class")
        t.class !== a.class && (t.class = _t([t.class, a.class]));
      else if (s === "style")
        t.style = Fn([t.style, a.style]);
      else if (Tn(s)) {
        const o = t[s], i = a[s];
        i && o !== i && !(L(o) && o.includes(i)) ? t[s] = o ? [].concat(o, i) : i : i == null && o == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Cn(s) && (t[s] = i);
      } else s !== "" && (t[s] = a[s]);
  }
  return t;
}
function Ue(e, t, n, a = null) {
  Re(e, t, 7, [
    n,
    a
  ]);
}
const Cr = /* @__PURE__ */ ho();
let Eo = 0;
function Er() {
  return Eo;
}
function Rr(e, t, n) {
  const a = e.type, s = (t ? t.appContext : e.appContext) || Cr, o = {
    uid: Eo++,
    vnode: e,
    type: a,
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
    scope: new ni(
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
    propsOptions: yo(a, s),
    emitsOptions: po(a, s),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: ee,
    // inheritAttrs
    inheritAttrs: a.inheritAttrs,
    // state
    ctx: ee,
    data: ee,
    props: ee,
    attrs: ee,
    slots: ee,
    refs: ee,
    setupState: ee,
    setupContext: null,
    // suspense related
    suspense: n,
    suspenseId: n ? n.pendingId : 0,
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
  return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = ur.bind(null, o), e.ce && e.ce(o), o;
}
let we = null;
const Fr = () => we || $e;
let Pn, nn;
{
  const e = Rn(), t = (n, a) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(a), (o) => {
      s.length > 1 ? s.forEach((i) => i(o)) : s[0](o);
    };
  };
  Pn = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => we = n
  ), nn = t(
    "__VUE_SSR_SETTERS__",
    (n) => an = n
  );
}
const on = (e) => {
  const t = we;
  return Pn(e), e.scope.on(), () => {
    e.scope.off(), Pn(t);
  };
}, cs = () => {
  we && we.scope.off(), Pn(null);
};
function Ro(e) {
  return e.vnode.shapeFlag & 4;
}
let an = !1;
function Hr(e, t = !1, n = !1) {
  t && nn(t);
  const { props: a, children: s } = e.vnode, o = Ro(e);
  gr(e, a, o, t), _r(e, s, n || t);
  const i = o ? Lr(e, t) : void 0;
  return t && nn(!1), i;
}
function Lr(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, tr);
  const { setup: a } = n;
  if (a) {
    Xe();
    const s = e.setupContext = a.length > 1 ? Ir(e) : null, o = on(e), i = sn(
      a,
      e,
      0,
      [
        e.props,
        s
      ]
    ), r = Os(i);
    if (je(), o(), (r || e.sp) && !Wt(e) && lo(e), r) {
      if (i.then(cs, cs), t)
        return i.then((l) => {
          nn(!0);
          try {
            us(e, l, t);
          } finally {
            nn(!1);
          }
        }).catch((l) => {
          In(l, e, 0, void 0, !0), e.ssrRender = (d, u) => u("<!---->");
        });
      e.asyncDep = i;
    } else
      us(e, i);
  } else
    Fo(e);
}
function us(e, t, n) {
  N(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : X(t) && (e.setupState = Ys(t)), Fo(e);
}
function Fo(e, t, n) {
  const a = e.type;
  e.render || (e.render = a.render || qe);
  {
    const s = on(e);
    Xe();
    try {
      nr(e);
    } finally {
      je(), s();
    }
  }
}
const Ho = /* @__PURE__ */ Symbol(), Ur = {
  get(e, t) {
    return fe(e, "get", ""), t === Ho ? e : e[t];
  }
};
function Ir(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, Ur),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Ha(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Ys(yi(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Xt)
        return Xt[n](e);
    },
    has(t, n) {
      return n in t || n in Xt;
    }
  })) : e.proxy;
}
function Dr(e) {
  return N(e) && "__vccOpts" in e;
}
const ie = (e, t) => /* @__PURE__ */ Ai(e, t, an);
function Nr(e, t, n) {
  try {
    kn(-1);
    const a = arguments.length;
    return a === 2 ? X(t) && !L(t) ? tn(t) ? I(e, null, [t]) : I(e, t) : I(e, null, t) : (a > 3 ? n = Array.prototype.slice.call(arguments, 2) : a === 3 && tn(n) && (n = [n]), I(e, t, n));
  } finally {
    kn(1);
  }
}
const Br = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let wa;
const ds = typeof window < "u" && window.trustedTypes;
if (ds)
  try {
    wa = /* @__PURE__ */ ds.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Lo = wa ? (e) => wa.createHTML(e) : (e) => e, zr = "http://www.w3.org/2000/svg", $r = "http://www.w3.org/1998/Math/MathML", Ye = typeof document < "u" ? document : null, fs = Ye && /* @__PURE__ */ Ye.createElement("template"), qr = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, a) => {
    const s = t === "svg" ? Ye.createElementNS(zr, e) : t === "mathml" ? Ye.createElementNS($r, e) : n ? Ye.createElement(e, { is: n }) : Ye.createElement(e);
    return e === "select" && a && a.multiple != null && s.setAttribute("multiple", a.multiple), s;
  },
  createText: (e) => Ye.createTextNode(e),
  createComment: (e) => Ye.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => Ye.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, a, s, o) {
    const i = n ? n.previousSibling : t.lastChild;
    if (s && (s === o || s.nextSibling))
      for (; t.insertBefore(s.cloneNode(!0), n), !(s === o || !(s = s.nextSibling)); )
        ;
    else {
      fs.innerHTML = Lo(
        a === "svg" ? `<svg>${e}</svg>` : a === "mathml" ? `<math>${e}</math>` : e
      );
      const r = fs.content;
      if (a === "svg" || a === "mathml") {
        const l = r.firstChild;
        for (; l.firstChild; )
          r.appendChild(l.firstChild);
        r.removeChild(l);
      }
      t.insertBefore(r, n);
    }
    return [
      // first
      i ? i.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, Wr = /* @__PURE__ */ Symbol("_vtc");
function Xr(e, t, n) {
  const a = e[Wr];
  a && (t = (t ? [t, ...a] : [...a]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const hs = /* @__PURE__ */ Symbol("_vod"), jr = /* @__PURE__ */ Symbol("_vsh"), Gr = /* @__PURE__ */ Symbol(""), Kr = /(?:^|;)\s*display\s*:/;
function Qr(e, t, n) {
  const a = e.style, s = ae(n);
  let o = !1;
  if (n && !s) {
    if (t)
      if (ae(t))
        for (const i of t.split(";")) {
          const r = i.slice(0, i.indexOf(":")).trim();
          n[r] == null && It(a, r, "");
        }
      else
        for (const i in t)
          n[i] == null && It(a, i, "");
    for (const i in n) {
      i === "display" && (o = !0);
      const r = n[i];
      r != null ? Yr(
        e,
        i,
        !ae(t) && t ? t[i] : void 0,
        r
      ) || It(a, i, r) : It(a, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = a[Gr];
      i && (n += ";" + i), a.cssText = n, o = Kr.test(n);
    }
  } else t && e.removeAttribute("style");
  hs in e && ((!s || t !== n) && (e[hs] = o ? a.display : ""), e[jr] && (a.display = "none"));
}
const hn = /\s*!important$/;
function It(e, t, n) {
  if (L(n))
    n.forEach((a) => It(e, t, a));
  else if (n == null && (n = ""), t.startsWith("--"))
    hn.test(n) ? e.setProperty(t, n.replace(hn, ""), "important") : e.setProperty(t, n);
  else {
    const a = Zr(e, t);
    hn.test(n) ? e.setProperty(
      yt(a),
      n.replace(hn, ""),
      "important"
    ) : e[a] = n;
  }
}
const ps = ["Webkit", "Moz", "ms"], aa = {};
function Zr(e, t) {
  const n = aa[t];
  if (n)
    return n;
  let a = Ce(t);
  if (a !== "filter" && a in e)
    return aa[t] = a;
  a = Es(a);
  for (let s = 0; s < ps.length; s++) {
    const o = ps[s] + a;
    if (o in e)
      return aa[t] = o;
  }
  return t;
}
function Yr(e, t, n, a) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ae(a) && n === a;
}
const ms = "http://www.w3.org/1999/xlink";
function gs(e, t, n, a, s, o = Jo(t)) {
  a && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(ms, t.slice(6, t.length)) : e.setAttributeNS(ms, t, n) : n == null || o && !Fs(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    o ? "" : We(n) ? String(n) : n
  );
}
function vs(e, t, n, a, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Lo(n) : n);
    return;
  }
  const o = e.tagName;
  if (t === "value" && o !== "PROGRESS" && // custom elements may use _value internally
  !o.includes("-")) {
    const r = o === "OPTION" ? e.getAttribute("value") || "" : e.value, l = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (r !== l || !("_value" in e)) && (e.value = l), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let i = !1;
  if (n === "" || n == null) {
    const r = typeof e[t];
    r === "boolean" ? n = Fs(n) : n == null && r === "string" ? (n = "", i = !0) : r === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function Jr(e, t, n, a) {
  e.addEventListener(t, n, a);
}
function el(e, t, n, a) {
  e.removeEventListener(t, n, a);
}
const bs = /* @__PURE__ */ Symbol("_vei");
function tl(e, t, n, a, s = null) {
  const o = e[bs] || (e[bs] = {}), i = o[t];
  if (a && i)
    i.value = a;
  else {
    const [r, l] = sl(t);
    if (a) {
      const d = o[t] = rl(
        a,
        s
      );
      Jr(e, r, d, l);
    } else i && (el(e, r, i, l), o[t] = void 0);
  }
}
const nl = /(Once|Passive|Capture)$/, al = /^on:?(?:Once|Passive|Capture)$/;
function sl(e) {
  let t, n;
  for (; (n = e.match(nl)) && !al.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : yt(e.slice(2)), t];
}
let sa = 0;
const ol = /* @__PURE__ */ Promise.resolve(), il = () => sa || (ol.then(() => sa = 0), sa = Date.now());
function rl(e, t) {
  const n = (a) => {
    if (!a._vts)
      a._vts = Date.now();
    else if (a._vts <= n.attached)
      return;
    const s = n.value;
    if (L(s)) {
      const o = a.stopImmediatePropagation;
      a.stopImmediatePropagation = () => {
        o.call(a), a._stopped = !0;
      };
      const i = s.slice(), r = [a];
      for (let l = 0; l < i.length && !a._stopped; l++) {
        const d = i[l];
        d && Re(
          d,
          t,
          5,
          r
        );
      }
    } else
      Re(
        s,
        t,
        5,
        [a]
      );
  };
  return n.value = e, n.attached = il(), n;
}
const ws = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, ll = (e, t, n, a, s, o) => {
  const i = s === "svg";
  t === "class" ? Xr(e, a, i) : t === "style" ? Qr(e, n, a) : Tn(t) ? Cn(t) || tl(e, t, n, a, o) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : cl(e, t, a, i)) ? (vs(e, t, a), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && gs(e, t, a, i, o, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (ul(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ae(a))) ? vs(e, Ce(t), a, o, t) : (t === "true-value" ? e._trueValue = a : t === "false-value" && (e._falseValue = a), gs(e, t, a, i));
};
function cl(e, t, n, a) {
  if (a)
    return !!(t === "innerHTML" || t === "textContent" || t in e && ws(t) && N(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return ws(t) && ae(n) ? !1 : t in e;
}
function ul(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const a = Ce(t);
  return Array.isArray(n) ? n.some((s) => Ce(s) === a) : Object.keys(n).some((s) => Ce(s) === a);
}
const dl = /* @__PURE__ */ re({ patchProp: ll }, qr);
let _s;
function fl() {
  return _s || (_s = xr(dl));
}
const hl = ((...e) => {
  const t = fl().createApp(...e), { mount: n } = t;
  return t.mount = (a) => {
    const s = ml(a);
    if (!s) return;
    const o = t._component;
    !N(o) && !o.render && !o.template && (o.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, pl(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
});
function pl(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function ml(e) {
  return ae(e) ? document.querySelector(e) : e;
}
const gl = ':host{--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--accent-ink: #1a1203;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;--sans: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;--mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;display:block;color:var(--fg);font:11px/1.35 var(--sans)}@media(prefers-color-scheme:dark){:host{--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--accent-ink: #1a1203;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}}:host([theme="light"]){--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;color-scheme:light}:host([theme="dark"]){--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}*{box-sizing:border-box}button,select,input{font:inherit;color:inherit}.lbl{font-size:10px;color:var(--muted);letter-spacing:.02em}:focus-visible{outline:2px solid var(--mod);outline-offset:1px}.scroller{overflow-x:auto}.device{background:var(--device);border:1px solid var(--line);border-radius:4px;overflow:hidden;min-width:1160px}.titlebar{display:flex;align-items:center;gap:10px;padding:5px 10px;background:var(--panel);border-bottom:1px solid var(--line)}.titlebar h1{font-size:12px;font-weight:700;margin:0;letter-spacing:.02em}.titlebar .sp{flex:1}.pill{border:1px solid var(--line);background:var(--inset);border-radius:3px;padding:2px 7px;cursor:pointer}.pill[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}.onoff{width:10px;height:10px;border-radius:50%;background:var(--accent);display:inline-block}.voicedots{display:inline-flex;gap:3px}.voicedots i{width:6px;height:6px;border-radius:1px;background:var(--inset);border:1px solid var(--line)}.voicedots i.on{background:var(--accent);border-color:var(--accent)}.editor{display:grid;grid-template-columns:310px 210px minmax(0,1fr);gap:1px;background:var(--line)}.sec{background:var(--device);padding:10px 12px;display:flex;flex-direction:column;gap:10px;min-width:0}.sec h2{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin:0;font-weight:600;display:flex;justify-content:space-between;gap:8px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}.row.spread{justify-content:space-between}.banks{display:flex;flex-direction:column;gap:4px}.bank{display:grid;grid-template-columns:62px repeat(8,minmax(0,1fr));gap:2px;align-items:center}.bank .bl{font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}.eb{height:22px;border:1px solid var(--line);background:var(--inset);border-radius:2px;cursor:pointer;font-family:var(--mono);font-size:10px;padding:0}.eb:hover{border-color:var(--muted)}.eb[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:600}.engname{background:var(--inset);border-radius:3px;padding:6px 8px}.engname b{font-size:13px}.knob{display:flex;flex-direction:column;align-items:center;gap:2px;width:62px;-webkit-user-select:none;user-select:none;touch-action:none;cursor:ns-resize}.knob.big{width:86px}.knob svg{display:block;overflow:visible}.knob .kname{font-size:10px;font-weight:600;text-align:center}.knob .ksub{font-size:9px;color:var(--muted);text-align:center;min-height:2.4em;line-height:1.2}.knob .kval{font-family:var(--mono);font-size:10px;background:var(--inset);border-radius:2px;padding:0 4px;min-width:40px;text-align:center;white-space:nowrap}.trk{fill:none;stroke:var(--knob-track);stroke-linecap:round}.val{fill:none;stroke:var(--accent);stroke-linecap:round}.modarc{fill:none;stroke:var(--mod);stroke-linecap:round;opacity:.85}.cap{fill:var(--panel);stroke:var(--line)}.ptr{stroke:var(--fg);stroke-width:2;stroke-linecap:round}.seg{display:inline-flex;border:1px solid var(--line);border-radius:3px;overflow:hidden}.seg button{border:0;background:var(--inset);padding:3px 7px;cursor:pointer;border-right:1px solid var(--line)}.seg button:last-child{border-right:0}.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);font-weight:600}.field{display:flex;flex-direction:column;gap:3px;align-items:flex-start}.stepper{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:3px;background:var(--inset)}.stepper button{border:0;background:transparent;width:20px;cursor:pointer}.stepper button:disabled{opacity:.35;cursor:default}.stepper span{min-width:34px;text-align:center;font-family:var(--mono)}.tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:-2px 0 0}.tabs button{border:1px solid var(--line);border-bottom:0;background:var(--inset);padding:4px 10px;border-radius:3px 3px 0 0;cursor:pointer;font-weight:600}.tabs button[aria-selected=true]{background:var(--panel);color:var(--fg);box-shadow:inset 0 2px 0 var(--accent)}.tabbody{background:var(--panel);border:1px solid var(--line);border-top:0;padding:10px;border-radius:0 0 3px 3px;min-width:0}.mxwrap{overflow-x:auto}table.mx{border-collapse:separate;border-spacing:2px}.mx th{font-weight:600;font-size:10px;padding:2px 4px;white-space:nowrap}.mx thead th{color:var(--muted);text-align:center}.mx thead th.grp{font-size:9px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid var(--line)}.mx tbody th{text-align:left;min-width:96px}.mx tbody th .sub{display:block;font-weight:400;font-size:9px;color:var(--muted)}.cell{width:44px;height:22px;background:var(--inset);border-radius:2px;position:relative;cursor:ns-resize;touch-action:none;-webkit-user-select:none;user-select:none;font-family:var(--mono);font-size:9.5px;text-align:center;line-height:22px;overflow:hidden}.cell .f{position:absolute;top:3px;bottom:3px;border-radius:1px}.cell .f.p{left:50%;background:var(--mod)}.cell .f.n{right:50%;background:var(--neg)}.cell .t{position:relative;color:var(--fg)}.cell.zero .t{color:transparent}.cell:hover{outline:1px solid var(--muted)}.cell.on .t{font-weight:600}.mxfoot{display:flex;gap:14px;align-items:flex-start;margin-top:10px}.modgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:8px}.mcard{background:var(--device);border:1px solid var(--line);border-radius:3px;padding:8px;display:flex;flex-direction:column;gap:6px}.mcard header{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:700;font-size:11px}.mcard header .row{gap:4px;align-items:center}.mcard svg.plot{width:100%;height:64px;background:var(--inset);border-radius:2px;display:block}.plot .curve{fill:none;stroke:var(--mod);stroke-width:1.6}.plot .area{fill:var(--mod);opacity:.15}.plot .mid{stroke:var(--line);stroke-dasharray:2 3}.mcard .row{gap:2px;justify-content:space-between;flex-wrap:nowrap}.mcard .knob{width:48px}select{background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:2px 4px}.num{width:52px;background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:1px 4px;font-family:var(--mono)}.intlist{display:flex;flex-direction:column;gap:1px;background:var(--line);border:1px solid var(--line);border-radius:3px;overflow:hidden}.irow{display:grid;grid-template-columns:minmax(180px,1.4fr) minmax(120px,1fr) minmax(120px,1fr);gap:10px;align-items:center;background:var(--device);padding:6px 8px}.irow.head{background:var(--panel);font-size:9px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}.irow .nm{font-weight:600}.irow .dv{font-family:var(--mono);font-size:9.5px;color:var(--muted);word-break:break-word}', st = -135, Ft = 135;
function On(e, t, n, a) {
  const s = (a - 90) * Math.PI / 180;
  return [e + n * Math.cos(s), t + n * Math.sin(s)];
}
function oa(e, t, n, a, s) {
  s < a && ([a, s] = [s, a]), s - a < 0.5 && (s = a + 0.5);
  const [o, i] = On(e, t, n, a), [r, l] = On(e, t, n, s);
  return `M${o.toFixed(2)} ${i.toFixed(2)}A${n} ${n} 0 ${s - a > 180 ? 1 : 0} 1 ${r.toFixed(2)} ${l.toFixed(2)}`;
}
function vl(e, t) {
  return e = Math.min(1, Math.max(0, e)), t >= 0 ? 1 - Math.pow(1 - e, 1 + 3 * t) : Math.pow(e, 1 - 3 * t);
}
const Be = (e) => `${Math.round(e * 100)}%`, vn = (e) => `${e > 0 ? "+" : ""}${Math.round(e * 100)}`, Gt = (e) => e < 1e3 ? `${e.toFixed(e < 10 ? 1 : 0)} ms` : `${(e / 1e3).toFixed(2)} s`, bl = (e) => `${e > 0 ? "+" : ""}${e} st`, wl = (e) => `${e > 0 ? "+" : ""}${Math.round(e)} ct`, _l = (e) => e <= 0 ? "-inf" : `${(20 * Math.log10(e)).toFixed(1)} dB`, yl = (e) => `${e < 10 ? e.toFixed(2) : e.toFixed(1)} Hz`, xl = (e) => `${Math.round(e * 360)}°`, Vl = (e) => Math.abs(e) < 5e-3 ? "Both" : e < 0 ? `Out ${Math.round(-e * 100)}` : `Aux ${Math.round(e * 100)}`, Sl = /* @__PURE__ */ JSON.parse('[{"id":0,"flags":1,"minValue":0,"maxValue":23,"defaultValue":8,"name":"Engine"},{"id":1,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Harmonics"},{"id":2,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Timbre"},{"id":3,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Morph"},{"id":4,"flags":3,"minValue":-48,"maxValue":48,"defaultValue":0,"name":"Coarse"},{"id":5,"flags":2,"minValue":-100,"maxValue":100,"defaultValue":0,"name":"Fine"},{"id":6,"flags":2,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Out/Aux"},{"id":7,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.8,"name":"Level"},{"id":8,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Note Mode"},{"id":9,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"LPG Mode"},{"id":10,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LPG Colour"},{"id":11,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LPG Decay"},{"id":12,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Accent"},{"id":13,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Voice Mode"},{"id":14,"flags":1,"minValue":1,"maxValue":16,"defaultValue":8,"name":"Voices"},{"id":15,"flags":0,"minValue":0,"maxValue":2000,"defaultValue":0,"name":"Glide"},{"id":16,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Time"},{"id":17,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Mod Amount"},{"id":18,"flags":1,"minValue":0,"maxValue":96,"defaultValue":48,"name":"Bend Range"},{"id":19,"flags":0,"minValue":20,"maxValue":300,"defaultValue":120,"name":"Tempo"},{"id":20,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"MIDI Mode"},{"id":100,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":2,"name":"Amp Attack"},{"id":101,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":300,"name":"Amp Decay"},{"id":102,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Amp Sustain"},{"id":103,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":200,"name":"Amp Release"},{"id":104,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp Attack Slope"},{"id":105,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Amp Decay Slope"},{"id":106,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Amp Release Slope"},{"id":107,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Amp Loop"},{"id":116,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":0,"name":"Env 2 Attack"},{"id":117,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":90,"name":"Env 2 Decay"},{"id":118,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Env 2 Sustain"},{"id":119,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":60,"name":"Env 2 Release"},{"id":120,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 Attack Slope"},{"id":121,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 2 Decay Slope"},{"id":122,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 2 Release Slope"},{"id":123,"flags":1,"minValue":0,"maxValue":2,"defaultValue":1,"name":"Env 2 Loop"},{"id":132,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":5,"name":"Env 3 Attack"},{"id":133,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":600,"name":"Env 3 Decay"},{"id":134,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.3,"name":"Env 3 Sustain"},{"id":135,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":400,"name":"Env 3 Release"},{"id":136,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 Attack Slope"},{"id":137,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 3 Decay Slope"},{"id":138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 3 Release Slope"},{"id":139,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Env 3 Loop"},{"id":200,"flags":1,"minValue":0,"maxValue":4,"defaultValue":0,"name":"LFO 1 Shape"},{"id":201,"flags":0,"minValue":0.01,"maxValue":40,"defaultValue":2.2,"name":"LFO 1 Rate"},{"id":202,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 1 Sync"},{"id":203,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 1 Amount"},{"id":204,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LFO 1 Shape Amount"},{"id":205,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 1 Phase"},{"id":206,"flags":0,"minValue":0,"maxValue":5000,"defaultValue":0,"name":"LFO 1 Fade In"},{"id":207,"flags":1,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 1 Retrigger"},{"id":208,"flags":1,"minValue":0,"maxValue":10,"defaultValue":6,"name":"LFO 1 Division"},{"id":216,"flags":1,"minValue":0,"maxValue":4,"defaultValue":4,"name":"LFO 2 Shape"},{"id":217,"flags":0,"minValue":0.01,"maxValue":40,"defaultValue":7,"name":"LFO 2 Rate"},{"id":218,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 2 Sync"},{"id":219,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 2 Amount"},{"id":220,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LFO 2 Shape Amount"},{"id":221,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 2 Phase"},{"id":222,"flags":0,"minValue":0,"maxValue":5000,"defaultValue":0,"name":"LFO 2 Fade In"},{"id":223,"flags":1,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 2 Retrigger"},{"id":224,"flags":1,"minValue":0,"maxValue":10,"defaultValue":6,"name":"LFO 2 Division"},{"id":1000,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Pitch"},{"id":1001,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Pitch"},{"id":1002,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Pitch"},{"id":1003,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Pitch"},{"id":1004,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Pitch"},{"id":1005,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Pitch"},{"id":1006,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Pitch"},{"id":1007,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Pitch"},{"id":1008,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Pitch"},{"id":1009,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Pitch"},{"id":1010,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Pitch"},{"id":1011,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Pitch"},{"id":1016,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Harmonics"},{"id":1017,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Harmonics"},{"id":1018,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Harmonics"},{"id":1019,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Harmonics"},{"id":1020,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Harmonics"},{"id":1021,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Harmonics"},{"id":1022,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Harmonics"},{"id":1023,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Harmonics"},{"id":1024,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Harmonics"},{"id":1025,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Harmonics"},{"id":1026,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Harmonics"},{"id":1027,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Harmonics"},{"id":1032,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Timbre"},{"id":1033,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Timbre"},{"id":1034,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Timbre"},{"id":1035,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Timbre"},{"id":1036,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Timbre"},{"id":1037,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Timbre"},{"id":1038,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Timbre"},{"id":1039,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Timbre"},{"id":1040,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Timbre"},{"id":1041,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Timbre"},{"id":1042,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Timbre"},{"id":1043,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Timbre"},{"id":1048,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Morph"},{"id":1049,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Morph"},{"id":1050,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Morph"},{"id":1051,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Morph"},{"id":1052,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Morph"},{"id":1053,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Morph"},{"id":1054,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Morph"},{"id":1055,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Morph"},{"id":1056,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Morph"},{"id":1057,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Morph"},{"id":1058,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Morph"},{"id":1059,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Morph"},{"id":1064,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Level"},{"id":1065,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Level"},{"id":1066,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Level"},{"id":1067,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Level"},{"id":1068,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Level"},{"id":1069,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Level"},{"id":1070,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Level"},{"id":1071,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Level"},{"id":1072,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Level"},{"id":1073,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Level"},{"id":1074,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Level"},{"id":1075,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Level"},{"id":1080,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Out/Aux"},{"id":1081,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Out/Aux"},{"id":1082,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Out/Aux"},{"id":1083,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Out/Aux"},{"id":1084,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Out/Aux"},{"id":1085,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Out/Aux"},{"id":1086,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Out/Aux"},{"id":1087,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Out/Aux"},{"id":1088,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Out/Aux"},{"id":1089,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Out/Aux"},{"id":1090,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Out/Aux"},{"id":1091,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Out/Aux"},{"id":1096,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Accent"},{"id":1097,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Accent"},{"id":1098,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Accent"},{"id":1099,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Accent"},{"id":1100,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Accent"},{"id":1101,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":1,"name":"Velocity > Accent"},{"id":1102,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Accent"},{"id":1103,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Accent"},{"id":1104,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Accent"},{"id":1105,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Accent"},{"id":1106,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Accent"},{"id":1107,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Accent"},{"id":1112,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > LPG Colour"},{"id":1113,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > LPG Colour"},{"id":1114,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > LPG Colour"},{"id":1115,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > LPG Colour"},{"id":1116,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > LPG Colour"},{"id":1117,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > LPG Colour"},{"id":1118,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > LPG Colour"},{"id":1119,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > LPG Colour"},{"id":1120,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > LPG Colour"},{"id":1121,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > LPG Colour"},{"id":1122,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > LPG Colour"},{"id":1123,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > LPG Colour"},{"id":1128,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > LPG Decay"},{"id":1129,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > LPG Decay"},{"id":1130,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > LPG Decay"},{"id":1131,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > LPG Decay"},{"id":1132,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > LPG Decay"},{"id":1133,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > LPG Decay"},{"id":1134,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > LPG Decay"},{"id":1135,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > LPG Decay"},{"id":1136,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > LPG Decay"},{"id":1137,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > LPG Decay"},{"id":1138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > LPG Decay"},{"id":1139,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > LPG Decay"}]'), kl = {
  parameters: Sl
}, La = kl.parameters, Ua = new Map(La.map((e) => [e.id, e])), V = {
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
}, se = {
  attack: 0,
  decay: 1,
  sustain: 2,
  release: 3,
  attackSlope: 4,
  decaySlope: 5,
  releaseSlope: 6,
  loop: 7
}, ue = {
  shape: 0,
  rate: 1,
  sync: 2,
  amount: 3,
  skew: 4,
  phase: 5,
  fadeIn: 6,
  retrigger: 7,
  division: 8
}, Dt = (e, t) => 100 + 16 * e + t, Uo = (e, t) => 200 + 16 * e + t, Mt = (e, t) => 1e3 + 16 * e + t, bn = [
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
], Al = [
  { name: "Pitch", unit: "±48 st" },
  { name: "Harmonics" },
  { name: "Timbre" },
  { name: "Morph" },
  { name: "Level", unit: "×" },
  { name: "Out ⇄ Aux" },
  { name: "Accent" },
  { name: "LPG Colour" },
  { name: "LPG Decay" }
], Ml = ["1/32", "1/16T", "1/16", "1/8T", "1/8", "1/4T", "1/4", "1/2", "1 bar", "2 bar", "4 bar"], Pl = ["Sine", "Triangle", "Saw", "Square", "Random"];
function Io() {
  const e = {};
  for (const t of La) e[t.id] = t.defaultValue;
  return e;
}
function _a(e, t) {
  const n = Ua.get(e);
  if (!n || !Number.isFinite(t)) return NaN;
  let a = Math.min(n.maxValue, Math.max(n.minValue, t));
  return n.flags & 1 && (a = Math.round(a)), a;
}
function ys(e) {
  const t = typeof e == "string" ? JSON.parse(e) : e, n = t && typeof t == "object" && "values" in t ? t.values : t;
  if (!n || typeof n != "object") throw new Error("Plaits state must be an object of parameter values");
  const a = Io();
  for (const [s, o] of Object.entries(n)) {
    const i = _a(Number(s), Number(o));
    Number.isNaN(i) || (a[Number(s)] = i);
  }
  return a;
}
function xs(e, t) {
  const n = {};
  for (const a of La) {
    const s = e[a.id];
    s !== void 0 && s !== a.defaultValue && (n[String(a.id)] = s);
  }
  return { format: "plaits-browser", version: 1, ...t ? { name: t } : {}, values: n };
}
const nt = Symbol("plaits-editor");
function Ol(e) {
  const t = /* @__PURE__ */ Un(Io()), n = /* @__PURE__ */ Qn("Init"), a = /* @__PURE__ */ Qn(0), s = /* @__PURE__ */ Qn("matrix"), o = /* @__PURE__ */ new Map();
  let i = !1;
  function r() {
    if (i = !1, !o.size) return;
    const d = [...o].map(([u, f]) => ({ id: u, value: f }));
    o.clear(), e.parameters(d);
  }
  function l(d) {
    for (const [u, f] of Object.entries(d)) t[Number(u)] = f;
  }
  return {
    values: t,
    presetName: n,
    activity: a,
    tab: s,
    get(d) {
      return t[d];
    },
    /** A user edit: stored and reported to the host (batched per task). */
    set(d, u) {
      const f = _a(d, u);
      Number.isNaN(f) || t[d] === f || (t[d] = f, o.set(d, f), i || (i = !0, queueMicrotask(r)));
    },
    /** Total matrix depth on a target row, for the knob rings. */
    targetDepth(d) {
      let u = 0;
      for (let f = 0; f < bn.length; ++f) u += Math.abs(t[Mt(d, f)]);
      return u * t[V.modAmount];
    },
    /** A user-chosen whole patch: replaces everything and reports it. */
    applyPreset(d) {
      o.clear(), l(ys(d)), n.value = d.name ?? "Untitled", e.preset(xs(t, n.value));
    },
    // Host-facing, silent.
    loadState(d) {
      l(ys(d));
      const u = typeof d == "string" ? JSON.parse(d) : d;
      n.value = u && typeof u.name == "string" ? u.name : "Untitled";
    },
    setParameters(d) {
      for (const { id: u, value: f } of d) {
        if (!Ua.has(u)) continue;
        const m = _a(u, f);
        Number.isNaN(m) || (t[u] = m);
      }
    },
    getState() {
      return xs(t, n.value);
    },
    getParameterValues() {
      const d = {};
      for (const [u, f] of Object.entries(t)) d[u] = f;
      return d;
    }
  };
}
const Tl = ["aria-label", "aria-valuenow"], Cl = ["width", "height", "viewBox"], El = ["stroke-width", "d"], Rl = ["stroke-width", "d"], Fl = ["stroke-width", "d"], Hl = ["cx", "cy", "r"], Ll = ["x1", "y1", "x2", "y2"], Ul = { class: "kname" }, Il = {
  key: 0,
  class: "ksub"
}, Dl = { class: "kval" }, J = /* @__PURE__ */ ut({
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
    const t = e, n = Ae(nt), a = ie(() => Ua.get(t.id)), s = ie(() => n.values[t.id]);
    function o(y) {
      const { minValue: O, maxValue: T } = a.value;
      return t.curve === "pow" ? Math.cbrt(Math.max(0, (y - O) / (T - O))) : t.curve === "log" ? Math.log(y / O) / Math.log(T / O) : (y - O) / (T - O);
    }
    function i(y) {
      const { minValue: O, maxValue: T } = a.value;
      return y = Math.min(1, Math.max(0, y)), t.curve === "pow" ? O + (T - O) * y * y * y : t.curve === "log" ? O * Math.pow(T / O, y) : O + (T - O) * y;
    }
    const r = ie(() => t.size === "big" ? 46 : t.size === "small" ? 26 : 32), l = ie(() => r.value + 8), d = ie(() => t.size === "big" ? 4 : 3), u = ie(() => st + o(s.value) * (Ft - st)), f = ie(() => {
      const y = l.value / 2, O = r.value / 2, T = d.value, _e = a.value.minValue < 0 && a.value.maxValue > 0 ? st + o(0) * (Ft - st) : st;
      let le = "";
      if (t.target !== void 0) {
        const at = n.targetDepth(t.target) * (t.ringScale ?? 1) * (Ft - st);
        at > 0 && (le = oa(y, y, O + T + 1, Math.max(st, u.value - at), Math.min(Ft, u.value + at)));
      }
      const [ye, xt] = On(y, y, O * 0.55, u.value), [Ke, dt] = On(y, y, O - T, u.value);
      return { c: y, r: O, w: T, track: oa(y, y, O, st, Ft), value: oa(y, y, O, _e, u.value), mod: le, ptr: { x1: ye, y1: xt, x2: Ke, y2: dt } };
    });
    let m = null;
    function k(y) {
      let O = i(o(s.value) + y);
      if (a.value.flags & 1) {
        const T = Math.sign(y);
        T && Math.round(O) === s.value && Math.abs(y) > 4e-3 && (O = s.value + T);
      }
      n.set(t.id, O);
    }
    function F(y) {
      y.button === 0 && (m = y.clientY, y.currentTarget.setPointerCapture(y.pointerId), y.preventDefault());
    }
    function C(y) {
      if (m === null) return;
      const O = m - y.clientY;
      m = y.clientY, k(O * (y.shiftKey ? 0.1 : 1) / 160);
    }
    function q() {
      m = null;
    }
    function B(y) {
      const O = y.shiftKey ? 5e-3 : 0.02;
      (y.key === "ArrowUp" || y.key === "ArrowRight") && (k(O), y.preventDefault()), (y.key === "ArrowDown" || y.key === "ArrowLeft") && (k(-O), y.preventDefault());
    }
    return (y, O) => (H(), D("div", {
      class: _t(["knob", { big: e.size === "big" }]),
      tabindex: "0",
      role: "slider",
      "aria-label": e.name,
      "aria-valuenow": s.value,
      onPointerdown: F,
      onPointermove: C,
      onPointerup: q,
      onPointercancel: q,
      onDblclick: O[0] || (O[0] = (T) => w(n).set(e.id, a.value.defaultValue)),
      onKeydown: B
    }, [
      (H(), D("svg", {
        width: l.value,
        height: l.value,
        viewBox: `0 0 ${l.value} ${l.value}`
      }, [
        x("path", {
          class: "trk",
          "stroke-width": f.value.w,
          d: f.value.track
        }, null, 8, El),
        x("path", {
          class: "val",
          "stroke-width": f.value.w,
          d: f.value.value
        }, null, 8, Rl),
        f.value.mod ? (H(), D("path", {
          key: 0,
          class: "modarc",
          "stroke-width": f.value.w - 1,
          d: f.value.mod
        }, null, 8, Fl)) : An("", !0),
        x("circle", {
          class: "cap",
          cx: f.value.c,
          cy: f.value.c,
          r: f.value.r - f.value.w - 2
        }, null, 8, Hl),
        x("line", {
          class: "ptr",
          x1: f.value.ptr.x1,
          y1: f.value.ptr.y1,
          x2: f.value.ptr.x2,
          y2: f.value.ptr.y2
        }, null, 8, Ll)
      ], 8, Cl)),
      x("div", Ul, G(e.name), 1),
      e.sub !== void 0 ? (H(), D("div", Il, G(e.sub), 1)) : An("", !0),
      x("div", Dl, G(e.format(s.value)), 1)
    ], 42, Tl));
  }
}), Nl = { class: "mcard" }, Bl = ["value", "aria-label"], zl = ["value"], $l = ["viewBox"], ql = ["d"], Wl = ["d"], Xl = { class: "row" }, ia = 340, Ht = 64, jl = /* @__PURE__ */ ut({
  __name: "EnvCard",
  props: {
    index: {},
    name: {}
  },
  setup(e) {
    const t = e, n = Ae(nt), a = (i) => Dt(t.index, i), s = [[0, "Hold sustain"], [1, "Trigger (one-shot)"], [2, "Loop"]], o = ie(() => {
      const i = (B) => n.values[a(B)], r = i(se.attack), l = i(se.decay), d = i(se.sustain), u = i(se.release), f = i(se.loop) === 1 ? 0 : Math.max(60, 0.25 * (r + l + u)), m = ia / (r + l + f + u || 1), k = (B) => Ht - 4 - B * (Ht - 8), F = [], C = (B, y, O, T, ne, _e) => {
        for (let le = 0; le <= _e; le++) {
          const ye = le / _e;
          F.push([(B + ye * y) * m, k(O + (T - O) * vl(ye, ne))]);
        }
      };
      C(0, r, 0, 1, i(se.attackSlope), 16), C(r, l, 1, d, i(se.decaySlope), 32), F.push([(r + l + f) * m, k(d)]), C(r + l + f, u, d, 0, i(se.releaseSlope), 32);
      const q = F.map((B, y) => `${y ? "L" : "M"}${B[0].toFixed(1)} ${B[1].toFixed(1)}`).join("");
      return { path: q, area: `${q}L${ia} ${Ht - 4}L0 ${Ht - 4}Z` };
    });
    return (i, r) => (H(), D("div", Nl, [
      x("header", null, [
        x("span", null, G(e.name), 1),
        x("select", {
          value: w(n).values[a(w(se).loop)],
          "aria-label": `${e.name} loop mode`,
          onChange: r[0] || (r[0] = (l) => w(n).set(a(w(se).loop), Number(l.target.value)))
        }, [
          (H(), D(Q, null, ve(s, ([l, d]) => x("option", {
            key: l,
            value: l
          }, G(d), 9, zl)), 64))
        ], 40, Bl)
      ]),
      (H(), D("svg", {
        class: "plot",
        viewBox: `0 0 ${ia} ${Ht}`,
        preserveAspectRatio: "none"
      }, [
        x("path", {
          class: "area",
          d: o.value.area
        }, null, 8, ql),
        x("path", {
          class: "curve",
          d: o.value.path
        }, null, 8, Wl)
      ], 8, $l)),
      x("div", Xl, [
        I(J, {
          id: a(w(se).attack),
          name: "Attack",
          curve: "pow",
          format: w(Gt)
        }, null, 8, ["id", "format"]),
        I(J, {
          id: a(w(se).decay),
          name: "Decay",
          curve: "pow",
          format: w(Gt)
        }, null, 8, ["id", "format"]),
        I(J, {
          id: a(w(se).sustain),
          name: "Sustain",
          format: w(Be)
        }, null, 8, ["id", "format"]),
        I(J, {
          id: a(w(se).release),
          name: "Release",
          curve: "pow",
          format: w(Gt)
        }, null, 8, ["id", "format"]),
        I(J, {
          id: a(w(se).attackSlope),
          name: "A slope",
          size: "small",
          format: w(vn)
        }, null, 8, ["id", "format"]),
        I(J, {
          id: a(w(se).decaySlope),
          name: "D slope",
          size: "small",
          format: w(vn)
        }, null, 8, ["id", "format"]),
        I(J, {
          id: a(w(se).releaseSlope),
          name: "R slope",
          size: "small",
          format: w(vn)
        }, null, 8, ["id", "format"])
      ])
    ]));
  }
}), Gl = {
  0: { name: "VA-VCF", group: "Firmware 1.2 bank", exposed: [["note", "f0. The sub-oscillator plays at 0.501·f0. Filter cutoff tracks the note 100%."], ["harmonics", "Resonance + filter slope + drive. res = 2.667·max("], ["timbre", "Cutoff. fc = f0·2^((t−0.2)·10), i.e. −24 st…+96 st relative to the note, capped at 0.25 (≈12 kHz)."], ["morph", "Waveform + sub level. shape = clamp((m−0.25)·2+0.5, 0.5, 1): saw for m≤0.25, morphing to square at m=0.5. pw = clamp((m−0.5)·2+0.5, 0.5, 0.98) for m≤0.75, else 2.5−2m: square → narrow pulse "], ["accent", "unused"], ["trigger", "unused by the engine (see above)"], ["OUT vs AUX", "Same cutoff, Q and drive. OUT = SoftClip(LP·gain), plus stage 2 when it is engaged. AUX = SoftClip(HP·gain) from stage 1 only, so AUX is always 2-pole."]], hidden: [{ n: "Waveform map breakpoints (saw→square span, PW sweep span, PW return)", loc: "engine2/virtual_analog_vcf_engine.cc:69-76", v: "shape ramps over m 0.25…0.5; PW ramps 0.5→0.98 over 0.5…0.75, then ret", what: "Order and speed of the MORPH waveform sweep", range: 'Expose as separate "shape" (saw↔square) and "PW" (0.5…0.98) params' }, { n: "Max pulse width", loc: ":76", v: "0.98 (the oscillator also clamps PW to [2f, 1−2f])", what: "Thinness of the narrowest pulse", range: "0.5…0.99" }, { n: "Sub-oscillator ratio / detune", loc: ":81", v: "0.501 × f0 (one octave down, ≈+3.5 cents sharp)", what: "Sub pitch and beating against the main oscillator", range: "ratio 0.25/0.5/1 (menu), detune ±20 cents" }, { n: "Sub waveform", loc: ":81", v: "pw 0.5, shape 1.0 (square)", what: "Sub timbre", range: "shape 0.5…1 (saw↔square), PW 0.5…0.98" }, { n: "Sub level curve", loc: ":78", v: "max(", what: "m−0.5", range: "−0.3,0)·5 (0 to 1 over the outer 20% of MORPH)" }, { n: "Cutoff mapping (offset, span, key tracking)", loc: ":83-84", v: "offset 0.2, span 120 st, 100% key tracking", what: "Cutoff range relative to the note", range: "offset 0…0.5, span 60…144 st, key tracking 0…100%" }, { n: "Max cutoff", loc: ":107", v: "0.25 normalized (≈12 kHz)", what: "Top of the filter sweep", range: "0.1…0.45" }, { n: "Resonance dead-zone / slope / curve", loc: ":89-92", v: "dead zone ±0.125, slope 2.667, q = res⁴·48", what: "How fast resonance comes in; maximum Q", range: "dead zone 0…0.25, max q 4…100" }, { n: "Stage-2 Q factor", loc: ":112", v: "0.5 + 0.025·q", what: "Resonance of the second (24 dB) pole pair", range: "0…0.5 × q" }, { n: "2-pole/4-pole crossfade", loc: ":86", v: "1−(h−0.4)·4 (fully 4-pole ≤0.4, fully 2-pole ≥0.65)", what: "Filter slope selection", range: 'Separate continuous "slope" 0…1' }, { n: "Drive / input gain", loc: ":93-94", v: "clamp(h+0.15, 0.7−0.3·res², 1)", what: "Saturation amount into and after the filter, and resonance gain compensation", range: "Separate drive 0.3…4" }, { n: "Saturation stages", loc: ":115-127", v: "SoftClip at input, after stage-1 LP, after stage-2 LP, and on HP", what: "Where the filter distorts", range: "Per-stage on/off (menu) or a drive multiplier" }, { n: "Filter mode routing", loc: ":119-127", v: "OUT = LP, AUX = HP", what: "Output responses", range: "Menu: LP/BP/HP/notch for each output (the SVF produces them all)" }] },
  1: { name: "Phase distortion", group: "Firmware 1.2 bank", exposed: [["note", "Carrier pitch. The code uses 0.5·f0 per oversampled sample, which equals f0 at the output rate."], ["harmonics", "Modulator ratio. modulator_f = min(0.25, f0·2^(LUT(h)/12)), where LUT = lut_fm_frequency_quantizer (plaits/resources.cc:3286, 129 points over h). The LUT spans −12…+36 st (ratio 0.5…8) with "], ["timbre", "Modulation index. amount = 8·t²·(1 − 3.8·modulator_f) (modulator_f is per oversampled sample), so the index drops at high modulator frequencies."], ["morph", "Asymmetry. pw = 0.5 + 0.49·m sets the modulator triangle's rise/fall split (symmetric triangle → ramp). On OUT the carrier phasor is also warped: φ += (φ⁴ − φ)·"], ["accent", "unused"], ["trigger", "unused"], ["OUT vs AUX", "OUT = cos(2π·(φ_warped + amount·tri_synced·w(2−w))), with w = 4φ(1−φ) as a fade near the carrier wrap. AUX = cos(2π·(φ + amount·tri_free))."]], hidden: [{ n: "Ratio quantizer table", loc: "engine2/phase_distortion_engine.cc:61-64, plaits/resources.c", v: "−12…+36 st with 23 plateaus (listed above)", what: "Which ratios HARMONICS snaps to", range: "Menu: quantized / free (continuous −24…+48 st) / integer-only" }, { n: "Max modulation index", loc: ":66", v: "8.0", what: "Brightness ceiling", range: "1…16" }, { n: "Index curve", loc: ":66", v: "t²", what: "TIMBRE feel", range: "exponent 1…3" }, { n: "HF index compensation", loc: ":67", v: "3.8", what: "How much the index drops at high modulator pitch (anti-harshness)", range: "0…4" }, { n: "Asymmetry range", loc: ":65", v: "0.5 + 0.49·m", what: "Triangle → ramp skew", range: "pw 0.01…0.99 (allow the <0.5 side too)" }, { n: "Modulator waveshape", loc: ":73, :75", v: "0.0 (pure triangle; the oscillator supports 0 = tri, 0.5 = saw, 1 = sq", what: "Modulator waveform: harder, buzzier PD/PM", range: "0…1" }, { n: "Carrier phasor warp", loc: "oscillator/variable_shape_oscillator.h:232-233", v: "(φ⁴−φ)·", what: "pw−0.5", range: "·2, OUT only, tied to MORPH" }, { n: "Sync wrap window", loc: "oscillator/variable_shape_oscillator.h:228-229", v: "w·(2−w), w = 4φ(1−φ)", what: "Tapers the modulation toward the carrier wrap (softens the sync edge)", range: "0…1 blend (off = harsher sync)" }, { n: "Carrier waveform", loc: "engine2/phase_distortion_engine.cc:79-83", v: "cosine (Sine(φ+0.25))", what: "Carrier shape", range: "Menu: sine/cosine/triangle" }] },
  5: { name: "Wave terrain", group: "Firmware 1.2 bank", exposed: [["note", "Path frequency f0 (the quadrature osc runs at f0/2 per oversampled sample)."], ["harmonics", "Terrain select/morph. z = min(1.05·h, 1)·(N − 1.0001), N = 8 (or 9 when a user terrain is loaded). The output crossfades linearly between terrain ⌊z⌋ and ⌊z⌋+1 (:203-207, :224-226)."], ["timbre", "Path radius. r = 0.1 + 0.9·t·a·(2−a) with a = max(1 − 8·f0, 0), so the radius shrinks toward 0.1 for high notes (f0 ≥ 1/8, about 6 kHz). The quadrature osc further scales the amplitude by (1"], ["morph", "Path offset / eccentricity. o = 1.9·m − 1 (−1…+0.9); x = x_path·(1−"], ["accent", "unused"], ["trigger", "unused"], ["OUT vs AUX", "OUT = mean over 2 oversamples of z. AUX = Sine(1 + 0.5·mean(y+z))."]], hidden: [{ n: "Terrain function list / order", loc: "engine2/wave_terrain_engine.cc:128-178, :203", v: "5 analytic + 3 wavetable + optional user", what: "Available timbral families and morph order", range: "Menu to pick the two endpoints (A/B) + crossfade, or a reorderable list" }, { n: "Per-terrain shape constants", loc: ":135-162", v: "e.g. Squash 2.0, denominators 0.2/0.35/2/0.17/0.35, gains 0.57, 0.159,", what: 'Fold density, "spikiness" and sharpness of each terrain', range: 'One "warp/density" macro per terrain, ×0.25…4' }, { n: "Radius base and span", loc: ":194-195", v: "0.1 + 0.9·t", what: "Minimum/maximum excursion (min brightness)", range: "base 0…0.5, span 0…1.5 (radius >1 hits terrain edges)" }, { n: "HF radius attenuation", loc: ":193", v: "1 − 8·f0", what: "Anti-harshness at high pitches", range: "slope 0…16" }, { n: "Offset range", loc: ":202", v: "1.9·m − 1 (−1…0.9)", what: "Center sweep extent", range: "−1…+1 on both axes" }, { n: "X-squeeze coupling", loc: ":220", v: "x-radius ×(1−", what: "o", range: "), y unaffected" }, { n: "Path shape", loc: ":199-200 (RenderQuadrature)", v: "circle (sin/cos, 1:1 frequency ratio)", what: "Trajectory", range: "x:y frequency ratio (Lissajous, menu or 0.5…4), path waveform" }, { n: "Terrain index scale", loc: ":206", v: "×1.05, top-clamped", what: "HARMONICS reaches the last terrain before the end of travel", range: "1.0…1.1" }, { n: "AUX phase-mod depth and source", loc: ":228, :231", v: "0.5·(y + z), offset 1.0", what: "AUX brightness; mix of path vs. height", range: "depth 0…2, y/z balance 0…1" }, { n: "Wavetable-as-terrain read mode", loc: ":90 (#define DIFFERENTIATE_WAVE_DATA), :108", v: "differentiated, scale 1/1024", what: "Raw (integrated, smoother/louder variance) vs. differentiated (true wave)", range: "toggle" }] },
  6: { name: "String machine", group: "Firmware 1.2 bank", exposed: [["note", "Root f0·0.998 (slightly flat). Note k plays at f0·0.998·chord_ratio[k]."], ["harmonics", "Chord. HysteresisQuantizer2(11 steps, hysteresis 0.075) on h·1.02 (chord_bank.h:74, chord_bank.cc:89). The 11 chords are OCT, 5, sus4, m, m7, m9, m11, 69, M9, M7, M (chord_bank.cc:68-80)."], ["timbre", "Filter cutoff + ensemble. fc_L = 2.2·f0·2^(10·t), fc_R = 1.5·fc_L, Q = 1.0 (:118-120). Ensemble amount ="], ["morph", "Registration. Smoothed by ONE_POLE(…, 0.1) per block (:91), then interpolated through an 11-row registration table (:57-83), from pure saw 8' through hybrids to pure square 8'."], ["accent", "unused"], ["trigger", "unused"], ["OUT vs AUX", "OUT = 0.66·LP_L + 0.33·LP_R, AUX = 0.66·LP_R + 0.33·LP_L, then ensemble. L carries notes 0 and 2, R carries notes 1 and 3."]], hidden: [{ n: "Chord table (11 × 4 semitone offsets)", loc: "chords/chord_bank.cc:68-80 (an alternative 17-chord JON_CHOR", v: "e.g. OCT {0, 0.01, 11.99, 12}, m7 {0, 3, 7, 10}, M {0, 4, 7, 12}", what: "Harmony; the 0.01/7.01/11.99 entries are deliberate ±1-cent doublings (chorusing)", range: "Editable chord list (menu + 4 interval fields, −24…+24 st), detune of doublings " }, { n: "Chord quantizer", loc: "chords/chord_bank.cc:89, chords/chord_bank.h:74", v: "11 steps, hysteresis 0.075, ×1.02", what: "Chord-select stability", range: "Menu" }, { n: "Number of voices", loc: "chords/chord_bank.h:40", v: "4 notes", what: "Chord density", range: "1…8" }, { n: "Root detune", loc: "engine2/string_machine_engine.cc:104", v: "×0.998 (≈−3.5 cents)", what: "Global tuning offset", range: "±50 cents" }, { n: "Registration table (11 × 6 footage levels)", loc: ":57-70", v: "rows Saw → Saw+Saw → Full saw → … → Square; columns Saw 8', Sq 8', Saw", what: "Drawbar-style timbre presets that MORPH scans", range: "Expose as 7 drawbars (0…1) directly, or keep the preset scan" }, { n: "Saw 1' footage", loc: ":99", v: "forced to 0", what: "Top footage (the oscillator supports it)", range: "0…1" }, { n: "Registration smoothing", loc: ":91", v: "one-pole 0.1 per block", what: "MORPH glide speed", range: "0.01…1" }, { n: "Per-voice gain / HF fade-out", loc: ":107-112", v: "0.25 × clamp(4 − 32·note_f0, 0, 1) (fades out between ≈4.5 kHz and 6 k", what: "Voice level; high-note cutoff", range: "gain 0…0.5" }, { n: "Note-to-channel routing", loc: ":113", v: "odd notes → AUX, even → OUT", what: "Stereo spread of the chord", range: "Spread 0…1 (all-center to hard split)" }, { n: "VCF cutoff mapping", loc: ":118", v: "2.2·f0·2^(10·t) (key-tracked)", what: "Brightness range", range: "offset ×0.5…4, span 60…144 st, key tracking 0…100%" }, { n: "Right-channel cutoff ratio", loc: ":120", v: "×1.5", what: "Stereo brightness difference", range: "1…2" }, { n: "VCF resonance / type", loc: ":119-120", v: "NaiveSvf LP, Q = 1.0", what: "Filter color", range: "Q 0.5…5; type menu LP/BP/HP" }, { n: "Stereo cross-mix", loc: ":126-127", v: "0.66 own / 0.33 other", what: "Stereo width before ensemble", range: "0…0.5 crossfeed" }, { n: "Ensemble amount / depth mapping", loc: ":131-132", v: "amount =", what: "t−0.5", range: "·2, depth = 0.35 + 0.65·t" }, { n: "Ensemble LFO rates", loc: "fx/ensemble.h:73-74", v: "slow 0.75 Hz, fast 6.57 Hz (phase increments 67289 / 589980)", what: "Chorus/vibrato speed", range: "slow 0.1…3 Hz, fast 2…12 Hz" }, { n: "Ensemble mod depths", loc: "fx/ensemble.h:83-84", v: "160 and 16 samples × depth (≈3.3 ms / 0.33 ms)", what: "Pitch-wobble amount of each LFO", range: "0…320 / 0…64 samples" }, { n: "Ensemble base delay", loc: "fx/ensemble.h:98-106", v: "192 samples (≈4 ms)", what: 'Chorus "size"/flange vs. chorus', range: "64…400 samples" }, { n: "Ensemble tap structure", loc: "fx/ensemble.h:70-71, 98-108", v: "3 taps at 0°/120°/240°, each ×0.33; L taps 2×L-line + 1×R-line (R mirr", what: "Solina-style 3-phase ensemble, stereo cross-taps", range: "Tap gain 0…0.5; dry/wet law" }] },
  7: { name: "Chiptune", group: "Firmware 1.2 bank", exposed: [["note", "Root f0. Chord voices f0·ratio[v]; arpeggio note f0·sorted_ratio·2^oct; bass 0.5·f0·2^oct (:109)."], ["harmonics", "Chord (same 11-chord table and quantizer as engine 6: 11 steps, hysteresis 0.075, ×1.02). In arp mode it is latched on each trigger; arp note count excludes the ±1-cent/octave doublings (cho"], ["timbre (unpatched)", 'Inversion/voicing. inv = t·20 (4 notes × 5 voices). Note i is transposed by 0.25·2^⌊(3+⌊inv⌋−i)/4⌋ (−2…+3 octaves); the "rotated" note crossfades between two octaves using frac(inv). Each vo'], ["timbre (clocked)", "Arp pattern. HysteresisQuantizer2(12, 0.075) (:48, :77): mode = p/3 ∈ {UP, DOWN, UP_DOWN, RANDOM}, range = 2^(p%3) ∈ {1, 2, 4} octaves (:78-79). Latched on the trigger."], ["morph", "Super-square shape. s = 0.995·m. Slave/master ratio = 0.51 + 0.98·s for s<0.5 (slave slower than master, which gives PWM-like duty changes), else 1 + 16·(s−0.5)² (up to ≈4.9×, a hard-sync sw"], ["accent", "unused"], ["trigger", "Unpatched = chord mode; patched = arpeggiator clock (+ envelope retrigger, envelope_state = 1, :81)."], ["envelope shape (TIMBRE attenuverter, clo", "Per-sample decay env *= 1 − (2/48000)·2^(5"], ["OUT vs AUX", "OUT = chord sum or arp voice (enveloped when enabled). AUX = NES triangle bass (enveloped only for s > 0)."]], hidden: [{ n: "Super-square ratio map", loc: "oscillator/super_square_oscillator.h:63-65; engine2/chiptune", v: "0.51+0.98s / 1+16(s−0.5)², s = 0.995·m", what: "PWM-ish (lower half) vs. sync-sweep (upper half) range", range: "low end 0.25…1, top ratio 2…8" }, { n: "Square duty", loc: "super_square_oscillator.h:104-141", v: "fixed 0.5 for both master and slave", what: "Base pulse width (NES had 12.5/25/50/75%)", range: "Menu: 12.5/25/50/75% or continuous 0.05…0.95" }, { n: "Chord voice count / inversion span", loc: "chords/chord_bank.h:40-41; chord_bank.cc:112, :124-125", v: "4 notes over 5 voices, 20 inversion steps, −2…+3 oct", what: "Voicing range", range: "span 1…6 oct" }, { n: "Chord voice gain / polarity", loc: "chord_bank.cc:119; chiptune_engine.cc:94-96", v: "0.25 each; odd voices inverted", what: "Level, phase-cancellation texture", range: "gain 0…0.5; polarity toggle" }, { n: "Chord table", loc: "chords/chord_bank.cc:68-80", v: "11 chords (shared with engine 6)", what: "Harmony / arp note set", range: "Editable list" }, { n: "Arp modes", loc: "engine2/arpeggiator.h:36-42, :71-118", v: "UP, DOWN, UP_DOWN (no end-note repeat), RANDOM (never repeats the same", what: "Pattern", range: "Menu (could add order-played, converge, etc.)" }, { n: "Arp ranges / pattern layout", loc: "engine2/chiptune_engine.cc:48, :78-79", v: "12 patterns = 4 modes × {1, 2, 4} octaves, hysteresis 0.075", what: "Range options", range: "Separate mode menu + range 1…4 oct" }, { n: "Arp note ordering", loc: "chords/chord_bank.h:62-71", v: "ratios folded to ≤2, then sorted ascending", what: "Arp walks the chord in pitch order within one octave", range: "toggle sorted/as-written" }, { n: "Bass octave / tracking", loc: "engine2/chiptune_engine.cc:109", v: "0.5·f0 × arp octave", what: "Bass register and whether it follows the arp", range: "−2…0 oct; follow on/off" }, { n: "NES triangle resolution", loc: "oscillator/nes_triangle_oscillator.h:43, :60-66, :140-141", v: "num_bits = 5 → 32 steps/cycle, 16 levels (4-bit)", what: "Lo-fi stepping of the bass", range: "bits 2…8 (menu)" }, { n: "NES→clean triangle crossfade", loc: "nes_triangle_oscillator.h:79-83", v: "fades from f = 1/64 (≈750 Hz) to 1/32 (≈1.5 kHz)", what: "Where the stepped character disappears", range: "threshold 0…1/16; off" }, { n: "Envelope decay law", loc: "engine2/chiptune_engine.cc:114-115", v: "1 − (2/sr)·2^(5", what: "s", range: ")·" }, { n: "Bass envelope amount law", loc: ":116-117, :120", v: "clamp(20·s, 0, 1), one-pole 0.01", what: "Whether the bass is enveloped", range: "Independent 0…1 bass-env amount" }, { n: "Envelope availability", loc: "voice.cc:183-190", v: "only when TRIG patched and TIMBRE CV unpatched; shape = TIMBRE attenuv", what: "Routing quirk", range: 'Expose "env decay" as a normal knob always available' }] },
  8: { name: "Virtual analog (VA)", group: "Classic pitched bank", exposed: [["note", "primary_f = NoteToFrequency(note) drives the square (OUT) and sync oscillator 1 (AUX). auxiliary_f = NoteToFrequency(note + detune) drives the saw (OUT) and sync oscillator 2 (AUX)."], ["HARMONICS", "Detune of the second oscillator, ComputeDetuning(h) (l.65-76): d = clamp(2.05h - 1.025, -1, 1)."], ["TIMBRE (OUT)", "Square pulse width square_pw = clamp(1.3t - 0.15, 0.005, 0.5) (l.196-197): a narrow pulse becomes a square by t ≈ 0.5. Square level square_gain = min(8t, 1) (l.203) fades the square in over "], ["TIMBRE (AUX)", "Sync amount sync = t² (l.173). Both slaves run at master + 48·t² semitones (l.177-180)."], ["MORPH (OUT)", "Saw shape (l.205-215). saw_pw = (m<0.5 ? m+0.5 : 1-2(m-0.5)) * 1.1, clamped 0.005..1. saw_shape = clamp(10 - 21m, 0, 1), where 1 = variable-slope triangle and 0 = notched saw. Result: m 0..0"], ["MORPH (AUX)", "Waveshape shape = clamp(1.5m, 0, 1) passed to VariableShapeOscillator (square_amt = max(2(ws-0.5),0), tri_amt = max(1-2ws,0), variable_shape_oscillator.h:137-138): triangle (m=0), saw (m=0.3"], ["accent / trigger", "Unused by the engine."]], hidden: [{ n: "Algorithm variant", loc: "virtual_analog_engine.h:36. Alternative code paths at virtua", v: "VA_VARIANT 2", what: "Variant 0: two varishape oscillators (TIMBRE and MORPH set their shapes) plus a sync AUX. Variant 1: crossfade between a detuned pair, a single oscill", range: "Menu {0, 1, 2}" }, { n: "Detune interval table", loc: "virtual_analog_engine.cc:57-59", v: "{0, 7.01, 12.01, 19.01, 24.01} semitones", what: "Which intervals HARMONICS sticks to, and the +1 cent beating offset", range: "Any intervals in ±36 st. Beating offset 0..20 cents" }, { n: 'Detune "stickiness"', loc: "virtual_analog_engine.cc:61-63, 75", v: "Smoothstep applied twice (Squash(Squash(f)))", what: "How strongly HARMONICS snaps to the table intervals. 0 passes = linear glide", range: "Integer 0..3 passes, or a continuous blend" }, { n: "HARMONICS scaling", loc: "virtual_analog_engine.cc:66", v: "2.05h - 1.025", what: "Dead zones at the ends of the knob", range: "Gain 2.0..2.2" }, { n: "Sync range", loc: "virtual_analog_engine.cc:178, 180 (AUX), 201 (OUT)", v: "48 semitones", what: "Maximum slave/master ratio in hard sync", range: "12..72 st" }, { n: "AUX sync curve", loc: "virtual_analog_engine.cc:173", v: "t²", what: "Response of the sync sweep", range: "Exponent 1..3" }, { n: "OUT sync onset / curve", loc: "virtual_analog_engine.cc:199-201", v: "Starts at t = 0.5, (t-0.5)²·4", what: "Where on TIMBRE sync begins, and its curve", range: "Onset 0.3..0.8" }, { n: "OUT square PW map", loc: "virtual_analog_engine.cc:196-197", v: "1.3t - 0.15, clamped 0.005..0.5", what: "Pulse-width sweep range", range: "Min PW 0.005..0.5" }, { n: "Square fade-in", loc: "virtual_analog_engine.cc:203", v: "min(8t, 1)", what: "Square level at low TIMBRE (silent at 0)", range: "Slope 1..∞" }, { n: "Saw PW map", loc: "virtual_analog_engine.cc:205-209", v: "V-shaped map ×1.1", what: "Triangle-to-ramp skew and notch position", range: "Scale 0.8..1.5" }, { n: "Saw tri→notch crossfade", loc: "virtual_analog_engine.cc:211", v: "10 - 21m", what: "Where on MORPH the triangle turns into the notch saw", range: "Crossover 0.3..0.7" }, { n: "Saw notch depth", loc: "oscillator/variable_saw_oscillator.h:42", v: "kVariableSawNotchDepth = 0.2", what: 'Depth of the step ("notch") in the notch-saw', range: "0..1" }, { n: "Saw fade-out", loc: "virtual_analog_engine.cc:214-215", v: "8(1-m), floor 0.02", what: "Saw level near MORPH = 1", range: "Floor 0..1" }, { n: "OUT mix", loc: "virtual_analog_engine.cc:224-238", v: "square ×0.3, saw ×0.5, both normalized by 1/max(gains)", what: "Square vs saw balance", range: "Each 0..1" }, { n: "AUX varishape PW map", loc: "virtual_analog_engine.cc:182-186", v: "shape 1.5m, PW 0.5 + (m-0.66)·1.46 clamped to 0.995", what: "Waveform morph speed and pulse-narrowing onset", range: "Onset 0.5..0.9" }, { n: "AUX combination", loc: "virtual_analog_engine.cc:192", v: "(osc2 - osc1)·0.5 (difference)", what: "Phase cancellation between the two sync voices. A sum would sound different", range: "Sign ±1, gain 0..1" }, { n: "Oscillator 2 start phase", loc: "virtual_analog_engine.cc:43", v: "set_master_phase(0.25)", what: "Initial phase offset of the AUX pair, so the difference does not cancel at unison", range: "0..1" }, { n: "Output gains", loc: "voice.cc:49", v: "OUT 0.8, AUX 0.8", what: "Level", range: "0..1" }] },
  9: { name: "Waveshaping", group: "Classic pitched bank", exposed: [["note", "f0 = NoteToFrequency(note) for both oscillators"], ["MORPH", "Slope oscillator PW pw = 0.45m + 0.5 (l.73): m = 0 is a symmetric triangle, m = 1 an asymmetric slope (95% rise, close to a ramp). AUX's sine source always uses a 0.5 triangle (l.77). MORPH "], ["HARMONICS", "Waveshaper selection. shape = 0.5 + (h-0.5)·atten (l.93), times 3.9999, crossfades between tables 0..4 (l.106-124): 0 inverse-tan, 1 inverse-sin, 2 linear (h = 0.5 means no shaping), 3 bump,"], ["TIMBRE", "Fold depth: index = shaped·g + 0.5 with g = 0.03 + 0.46·t·atten2 (l.97, 125), reading the 512-point Hermite-interpolated lut_fold (OUT) and -lut_fold_2 (AUX). AUX blend: ov = t(2-t) then ov("], ["accent / trigger", "Unused"]], hidden: [{ n: "Slope PW range", loc: "waveshaping_engine.cc:73", v: "0.5 + 0.45m (0.5..0.95)", what: "Source waveform asymmetry, which adds even harmonics before shaping", range: "0.05..0.95 (allow reversal)" }, { n: "Waveshaper table set and order", loc: "waveshaping_engine.cc:106-110. Tables: plaits/resources/look", v: "[inv-tan arccos(tan(s(1-2x))/8)/π, inv-sin arccos(1-2x)/π, linear, bum", what: "Transfer-curve character. Bump and double-bump add strong even/odd overtones, inverse curves soften", range: "Menu or editable curve list. The 8 in inv-tan (steepness) 2..16, the 1.5 in bump" }, { n: "Fold curve (OUT)", loc: "lookup_tables.py:110-118", v: "sin(8πx)·w + atan(3x)·(1-w), w = exp(-4x²)², x ∈ [-1, 1]", what: "Number of folds (sine frequency 8π gives about 8 lobes), center-window width, soft-clip edges", range: "Fold freq 2π..16π, window 1..8, atan gain 1..10" }, { n: "Fold curve (AUX)", loc: "lookup_tables.py:121-141", v: "5 op-amp dead-band stages (resistors 10k/100k, 49.9k/44.2k, 91k/18k, 3", what: "x", range: "), input ×12 V" }, { n: "Fold depth range", loc: "waveshaping_engine.cc:97", v: "offset 0.03, span 0.46", what: "Minimum and maximum fold gain (0.49 reaches the table edges)", range: "Offset 0..0.2, span 0.2..0.49" }, { n: "AUX sine↔fold crossfade curve", loc: "waveshaping_engine.cc:99-103", v: "Double x(2-x)", what: "How fast fold_2 replaces the sine on TIMBRE", range: "Exponent 0.25..1" }, { n: "AUX clean source", loc: "waveshaping_engine.cc:77, 131", v: "Triangle at PW 0.5 through Sine(x/4 + 0.5) (a triangle-to-sine shaper)", what: 'The "dry" end of AUX is a pure sine', range: "Could take PW from MORPH" }, { n: "Output gains", loc: "voice.cc:50", v: "OUT 0.7, AUX 0.6", what: "Level", range: "0..1" }] },
  10: { name: "2-op FM", group: "Classic pitched bank", exposed: [["note", "Carrier at NoteToFrequency(note-24) at the 4× rate (so the real pitch is the note) (l.64, 81). Sub at half the carrier increment (l.107)."], ["HARMONICS", "Modulator/carrier ratio in semitones = Interpolate(lut_fm_frequency_quantizer, h, 128) (l.66-69). The modulator runs at note + ratio, clamped to ≤ 0.5 normalized. The table holds 23 ratios, "], ["TIMBRE", "FM index: amount = 2·t²·hf_taming (l.86). SinePM phase offset is in cycles, so the peak deviation is 2 cycles (4π rad)."], ["MORPH", 'Feedback fb = 2m - 1 (l.89). m > 0.5: the modulator is phase-modulated by a lowpassed copy of the *carrier output*, depth 0.25·fb² cycles (l.108-110), giving a classic gritty "operator feedb'], ["accent / trigger", "Unused"]], hidden: [{ n: "FM ratio table", loc: "plaits/resources/lookup_tables.py:56-78. Read at fm_engine.c", v: "23 ratios (listed above), triple plateaus, gap-filled to 128 entries", what: 'Available harmonic and inharmonic ratios, and how "sticky" they are', range: "Menu of ratio sets (harmonic-only, DX-style integer, free) plus a plateau-width " }, { n: 'Ratio detune ("+16 cents" entries)', loc: "lookup_tables.py:56-58", v: "+16 cents on 0.5, 1, 2", what: 'Slow beating "chorus" ratios', range: "0..50 cents" }, { n: "Max FM index", loc: "fm_engine.cc:86", v: "2.0 cycles (= 4π rad peak)", what: "Brightness ceiling", range: "0.5..8" }, { n: "Index curve", loc: "fm_engine.cc:86", v: "t²", what: "Response of TIMBRE", range: "Exponent 1..3" }, { n: "Positive feedback depth", loc: "fm_engine.cc:108", v: "0.25·fb² cycles", what: "Strength of the modulator PM self-feedback (noise/saw-like edge)", range: "0..1" }, { n: "Negative feedback depth", loc: "fm_engine.cc:98", v: "0.5·fb² (frequency multiplier)", what: "Strength of the frequency-feedback chaos", range: "0..2" }, { n: "Feedback path lowpass", loc: "fm_engine.cc:113", v: "ONE_POLE(prev, carrier, 0.05) at the 4× rate (about 1.5 kHz corner)", what: "Smoothness of the feedback signal. Higher values make it harsher and more chaotic", range: "0.01..1" }, { n: "Sub-oscillator ratio", loc: "fm_engine.cc:107", v: "Carrier increment >> 1 (½ frequency)", what: "AUX pitch relative to the carrier", range: "Menu {1/4, 1/2, 1, 2}" }, { n: "Sub PM depth", loc: "fm_engine.cc:112", v: "amount·carrier·0.25", what: "How strongly the carrier modulates the sub on AUX", range: "0..1" }, { n: "Output gains", loc: "voice.cc:51", v: "OUT 0.6, AUX 0.6", what: "Level", range: "0..1" }] },
  11: { name: "Grain / formant", group: "Classic pitched bank", exposed: [["note", "Carrier/window rate f0 for both outputs (l.58). The grainlet carrier is clamped to ≤ 0.125 normalized (grainlet_oscillator.h:65-67)."], ["TIMBRE (OUT)", "Formant 1 = NoteToFrequency(24 + 84t) (l.60): MIDI 24..108, about 32.7 Hz to 4.19 kHz, independent of note."], ["TIMBRE (AUX)", "Z formant = NoteToFrequency(note + 96t) (l.76): 0 to +96 semitones above the note (clamped to 0.25 normalized)."], ["HARMONICS (OUT)", "Formant 2 = formant 1 × 2^((-24+48h)/12) (l.61), so ±2 octaves with unison at 0.5. Carrier bleed: below 0.5, b = 1-2h, then b(2-b) (l.62-65), mixes the unmodulated window into each grain, ca"], ["HARMONICS (AUX)", 'Z "mode" (z_oscillator.h:163-172), 3 regions. <0.333: offset 1, phase shift 0.25 + 1.5·mode. 0.333–0.666: phase shift 0.7495 - 0.75(mode-0.33), offset -sin(phase shift). >0.666: same phase s'], ["MORPH (OUT)", "Grain window shape s = 0.33 + (m-0.33)·max(1 - 24·f0, 0) (l.66-67). Above about f0 = 2 kHz it is forced toward 0.33. Carrier() (grainlet_oscillator.h:142-167) works on 3s in 3 zones. Zone 0:"], ["MORPH (AUX)", "Z contour (z_oscillator.h:176-184). <0.5: contour = 1 + (sin(c+0.25)-1)·2m, and the second half-cycle ramp is scaled by 2m, fading from flat to a cosine window. ≥0.5: contour = sin(c + m/2),"], ["accent / trigger", "Unused"]], hidden: [{ n: "OUT formant range", loc: "grain_engine.cc:60", v: "MIDI 24 + 84t (fixed, not key-tracked)", what: "Low/high formant limits, and key-tracking amount (currently 0)", range: "Base 0..60, span 48..108, key-track 0..1" }, { n: "Formant 2 ratio span", loc: "grain_engine.cc:61", v: "±24 st", what: "Spread between the two grainlet formants", range: "±0..±36 st" }, { n: "Carrier bleed zone and curve", loc: "grain_engine.cc:62-65; grainlet_oscillator.h:176", v: "Active below h = 0.5, b(2-b)", what: "How much of the bare window leaks into the output", range: "Threshold 0..1, max bleed 0..2" }, { n: "Grain-window shape constants", loc: "grainlet_oscillator.h:148, 154, 163", v: "Compression 15, breakpoint 0.001..0.5, decay compression 14.5", what: "Shortest grain length and attack/decay asymmetry extremes", range: "4..63 / 0.0001..0.5 / 4..63" }, { n: "Window-shape pitch taming", loc: "grain_engine.cc:66-67", v: "Center 0.33, 1 - 24·f0", what: "At high notes MORPH loses effect (fixed 0.33). Musically audible as a pitch-dependent timbre", range: "0..48" }, { n: "Second formant / mix", loc: "grain_engine.cc:69-73", v: "Two grainlets, equal 1:1 sum", what: "Balance of formant 1 vs 2", range: "0..1 crossfade" }, { n: "Z formant span", loc: "grain_engine.cc:76", v: "+96 st", what: "Resonance sweep range on AUX", range: "24..120" }, { n: "Z sync multiplier", loc: "z_oscillator.h:102, 108", v: "Discontinuity phase at 2·f0 (formant resets twice per period)", what: 'Resonant "double-pulse" character', range: "Menu {1, 2, 4}" }, { n: "Z mode zone thresholds and phase constants", loc: "z_oscillator.h:163-172", v: "0.333 / 0.666, 0.25 + 1.5·mode, 0.7495 - 0.75(mode-0.33), offset 1 / -", what: "Waveform families selected by HARMONICS on AUX", range: "Thresholds 0..1. Could become a 3-way menu plus a continuous phase" }, { n: "VOSIM alternative", loc: "grain_engine.h:57, grain_engine.cc:41 (commented out); oscil", v: "Unused", what: "Two sync'd sine formants × carrier, a classic VOSIM. Could replace the Z oscillator on AUX", range: "Menu {Z, VOSIM}" }, { n: "Output gains", loc: "voice.cc:52", v: "OUT 0.7, AUX 0.6", what: "Level", range: "0..1" }] },
  12: { name: "Additive", group: "Classic pitched bank", exposed: [["note", "Fundamental f0. Each partial k is attenuated by (1 - 2·k·f0) and dropped at Nyquist (harmonic_oscillator.h:69-73)."], ["TIMBRE", "Spectral centroid. center = t·(n + margin) - 0.5·margin, with n = N-1 (23 for OUT, 7 for AUX) and margin = (1/slope - 1)/(1+bumps) (l.62-64). The peak sweeps from below the 1st partial to be"], ["MORPH", "Spectral width. raw = (1 - 0.6h)·m, slope = 0.01 + 1.99·raw³ (l.127-128). Per partial: o ="], ["HARMONICS", '"Bumps": bumps = 16h² (l.129). Each gain is multiplied by 1 + sin(2π(0.25 + o·bumps)) (l.74-77), then raised to the 4th power overall (g*=g; g*=g, l.78-79). This gives a ripple/comb pattern '], ["accent / trigger", "Unused"]], hidden: [{ n: "Number of OUT partials", loc: "additive_engine.cc:108-111, 136; additive_engine.h:37-39", v: "24 (index table 0..23). Engine allocates 36 slots, batch 12", what: "Spectral extent and brightness ceiling", range: "Menu 8/12/24/36 (CPU-bound)" }, { n: "AUX harmonic set", loc: "additive_engine.cc:113-115, 146", v: "{0,1,2,3,5,7,9,11} = harmonics 1,2,3,4,6,8,10,12", what: "Organ-drawbar flavor of AUX", range: "Menu: organ / odd-only / integer / custom list" }, { n: "Width curve", loc: "additive_engine.cc:128", v: "0.01 + 1.99·x³", what: "Response and min/max width of MORPH", range: "min 0.001..0.1, max 1..4, exponent 1..4" }, { n: "Bump-to-width coupling", loc: "additive_engine.cc:127", v: "1 - 0.6h", what: "HARMONICS narrowing MORPH's range", range: "0..1" }, { n: "Bump density", loc: "additive_engine.cc:129", v: "16h²", what: "Number of ripples across the spectrum", range: "Max 4..32" }, { n: "Bump phase", loc: "additive_engine.cc:74", v: "0.25 (peak at centroid)", what: "Whether the centroid sits on a ripple peak (0.25) or trough (0.75)", range: "0..1 (wraps)" }, { n: "Gain shaping exponents", loc: "additive_engine.cc:70-79", v: "Squared before the bump, then ^4", what: "Peak sharpness / contrast of the spectral envelope", range: "Exponent 1..8" }, { n: "Spectral smoothing", loc: "additive_engine.cc:91", v: "ONE_POLE(amp, gain, 0.001) per block (about 0.25 s time constant)", what: 'Spectral glide / "morph lag" when knobs move. Very audible', range: "0.0005..1 (≈ 0.5 s .. instant)" }, { n: "Output gains", loc: "voice.cc:53", v: "OUT 0.8, AUX 0.8", what: "Level", range: "0..1" }] },
  13: { name: "Wavetable", group: "Classic pitched bank", exposed: [["note", "Phase increment f0"], ["TIMBRE", "X = t·6.9999 (column within a row: the member of a family). Pre-smoothed ONE_POLE(…, 0.2) per block (l.121)."], ["MORPH", "Y = m·6.9999 (row: the wave family). Same 0.2 smoothing (l.122)."], ["HARMONICS", "Z = h·6.9999, smoothed with 0.05 (l.123). Bank positions 0..7 map to banks A B C D D C B A (z ≥ 4 → 7-z, l.184-189). The first half (h < 0.43) interpolates smoothly. From h 0.43 to 0.57, qua"], ["accent / trigger", "Unused"]], hidden: [{ n: "Bank map / Z layout", loc: "wavetable_engine.cc:184-189; 40-43", v: "Mirrored A B C D D C B A", what: "Which banks HARMONICS visits and in what order", range: 'Menu: bank picker per Z slot, or a "mirror on/off" toggle' }, { n: "User bank default scramble", loc: "wavetable_engine.cc:80", v: "w·101 mod 192", what: "Contents of bank D when no user data is loaded", range: "Menu of preset maps / seed" }, { n: "Wave contents", loc: "plaits/resources/wavetables.py:227-274", v: "192 ROM waves (see list above)", what: "The raw material", range: "Wave import / bank editor (a file-loading UI, not a slider)" }, { n: "Quantized-zone position", loc: "wavetable_engine.cc:129", v: "Ramp at Z 3..4 (h 0.43..0.57)", what: 'Where stepped mode begins. Could be a separate "interpolate ⇄ step" control', range: 'Independent 0..1 "quantize" slider' }, { n: "Step sharpness", loc: "wavetable_engine.cc:137-139", v: "Clamp(frac, 16)", what: "How hard the stepped mode snaps (16 = 1/16-wide crossfade)", range: "1..64" }, { n: "Position glide (per-sample LP)", loc: "wavetable_engine.cc:130-131, 156-158", v: "clamp(2·f0·(4-3q), 0.01, 0.1)", what: "Pitch-dependent slew of wave scanning. Slower in stepped mode", range: "0.001..1" }, { n: "Control pre-smoothing", loc: "wavetable_engine.cc:121-123", v: "X, Y: 0.2. Z: 0.05 (per block)", what: "Knob/CV lag in wave selection", range: "0.01..1" }, { n: "AUX bit depth", loc: "wavetable_engine.cc:214", v: "×32 truncation (5-bit, truncating toward zero)", what: "Lo-fi crunch on AUX", range: "1..8 bits (menu or stepped)" }, { n: "Output gains", loc: "voice.cc:54", v: "OUT 0.6, AUX 0.6", what: "Level", range: "0..1" }] },
  14: { name: "Chords", group: "Classic pitched bank", exposed: [["note", "Base f0 = NoteToFrequency(note)·0.998 (l.131). Voice frequencies are f0·ratio[voice]. The wavetable layer adds ×1.004 (l.148)."], ["HARMONICS", "Chord type: HysteresisQuantizer2(11 steps, hysteresis 0.075, non-symmetric) on h·1.02 (chord_bank.h:74, chord_bank.cc:89). Chords (semitones, chord_bank.cc:68-80): OCT {0, .01, 11.99, 12}, 5"], ["TIMBRE", "Inversion/voicing, smoothed ONE_POLE(…, 0.1) per block (l.111). inv = t·20 (4 notes × 5 voices, chord_bank.cc:112). The integer part rotates notes up one at a time: transposition = 0.25·2^(("], ["MORPH", 'Smoothed with 0.1 (l.110). 0..0.465: divide-down registration r = max(1 - 2.15m, 0), read through the 8-entry registration table in *reverse* (m = 0 is the last entry, "saw+square+high harmo'], ["accent / trigger", "Unused"]], hidden: [{ n: "Chord table", loc: 'chords/chord_bank.cc:68-80 (default). Alternative 17-chord "', v: "11 chords (listed above), 4 notes each, ±0.01 st detunes on doubled no", what: "Harmony palette", range: "Menu: table A (11) / table B (17) / user-editable 4-note tables" }, { n: "Chord quantizer hysteresis and scale", loc: "chord_bank.cc:89; chord_bank.h:74", v: "0.075, ×1.02", what: "Chord-switching stability", range: "Hysteresis 0..0.25" }, { n: "Unison detune in OCT / 5 chords", loc: "chord_bank.cc:69-70", v: "0.01 st (1 cent)", what: "Beating on doubled notes", range: "0..20 cents" }, { n: "Inversion span", loc: "chord_bank.cc:112, 119, 124-125", v: "20 steps, start transposition 0.25 (-2 oct), +1 oct per 4 steps, base ", what: "Voicing range and register", range: "Start -3..0 oct, steps 4..32" }, { n: "Registration table", loc: "chord_engine.cc:59-69", v: "8 entries × [saw 8', sq 8', saw 4', sq 4', saw 2', sq 2'] (square, saw", what: "Organ/string-machine footages", range: "Editable 6-drawbar mixer (6 sliders) or preset menu" }, { n: "Registration sweep scale", loc: "chord_engine.cc:117", v: "1 - 2.15m", what: "How much of MORPH the organ zone uses", range: "1.5..3" }, { n: "Organ→wavetable fade points", loc: "chord_engine.cc:55-57, 135", v: "{0.55, 0.47, 0.49, 0.51, 0.53}, slope 50", what: "Where and how staggered the per-voice crossover happens", range: "Center 0.3..0.7, spread 0..0.1, slope 10..200" }, { n: "Wavetable wave list", loc: "chord_engine.cc:84-102", v: "15 waves from the wavetable ROM: Braids row (bank C, row 6) cols 1, 6,", what: "Timbres for the upper MORPH zone", range: "Menu / wave picker" }, { n: "Wavetable scan map", loc: "chord_engine.cc:132", v: "(m - 0.535)·2.15", what: "Range of the wavetable sweep", range: "Offset 0.4..0.7" }, { n: "Layer detune", loc: "chord_engine.cc:131, 148", v: "Base ×0.998 (-3.5 ¢), wavetable ×1.004 (+6.9 ¢ vs organ)", what: "Chorus/beating between layers during the crossfade", range: "0..±20 cents" }, { n: "AUX root gain", loc: "chord_engine.cc:166-169", v: "Root voices to AUX ×3, also summed into OUT ×1", what: "Bass/root level on AUX", range: "0..4" }, { n: "Control smoothing", loc: "chord_engine.cc:110-111", v: "0.1 per block on MORPH and TIMBRE", what: "Glide of inversions and registrations", range: "0.01..1" }, { n: "Output gains", loc: "voice.cc:55", v: "OUT 0.8, AUX 0.8", what: "Level", range: "0..1" }] },
  15: { name: "Speech", group: "Classic pitched bank", exposed: [["note", "Glottal pitch for all three. LPC: pitch_shift = f0 / (rate_ratio·100 Hz/fs) (controller l.240-241), so the pitch follows the note independently of the formant shift. The recorded contour is "], ["HARMONICS", "Model/bank selector. 0–0.167 naive→SAM. 0.167–0.333 SAM→LPC vowels. Above 0.333, HysteresisQuantizer2(6 steps, 0.1) on (6h-2)·0.275 (l.46, 118-119) gives -1 (LPC vowels+consonants, h ≈ 0.333"], ["TIMBRE", "*Naive:* vocal register, 5 interpolated columns. *SAM:* formant shift ×(1 + 2.5t), so 1..3.5×. *LPC:* formant shift by changing the LPC clock, rate_ratio = 2^((t-0.5)·3) = ±18 semitones (con"], ["MORPH", "*Naive/SAM/LPC-vowels:* vowel position (naive 5, SAM 9, LPC 5 vowels; interpolated). *LPC words, untriggered:* continuous scrub position through all frames of the bank (address·(num_frames -"], ["accent", "Word-bank mode with TRIG patched only: per-utterance gain (smoothed, l.298). Otherwise ignored (gain = 1)."], ["trigger", "See Trigger behavior above."], ["prosody (voice: FM attenuverter)", "LPC pitch contour depth, f = (100 Hz + (frame_f0 - 100 Hz)·prosody)·pitch_shift (lpc_speech_synth.cc:62-64). 0 = monotone at the note, 1 = original intonation, negative = inverted intonation"], ["speed (voice: MORPH attenuverter)", "LPC frame duration ×2^(-24·speed/12) (l.242), so +1 is 4× faster and -1 is 4× slower."]], hidden: [{ n: "Model zone layout", loc: "speech_engine.cc:67-115", v: "group = 6h. Naive/SAM/LPC crossfades over 0..2, double-smoothstep blen", what: "How much of HARMONICS goes to model morphing vs bank selection", range: "Menu {naive, SAM, LPC} + separate morph slider" }, { n: "Word-bank quantizer", loc: "speech_engine.cc:46, 118-119", v: "6 steps, hysteresis 0.1, scale 0.275", what: "Bank switching", range: "Menu for the bank directly" }, { n: "LPC word banks", loc: "speech/lpc_speech_synth_words.h:36-44; .cc:1565-1571", v: "5 banks, 92 words total", what: "Vocabulary", range: "Menu, or user LPC-10 import" }, { n: "LPC vowel/consonant table", loc: "speech/lpc_speech_synth_phonemes.cc:35-124; controller.h:89-", v: "5 vowels (a, e, i, o, u, energy 192, period 80) + 10 consonants", what: 'Untriggered "vowel scanner" sound and click consonants', range: "Editable table / menu" }, { n: "Consonant chooser", loc: "lpc_speech_synth_controller.cc:266-268; sam_speech_synth.cc:", v: "Pseudo-random (m + 3t + 7f)·8 mod N", what: "Which consonant plays on trigger", range: 'Menu "consonant = random / fixed index"' }, { n: "LPC frame rate", loc: "lpc_speech_synth_controller.h:93; controller.cc:287-288", v: "40 fps", what: "Base speech rate", range: "10..160 fps" }, { n: "LPC base sample rate / formant shift span", loc: "controller.cc:236-237", v: "48 kHz/6 = 8 kHz, ±18 st ((t-0.5)·36)", what: "Formant-shift range", range: "±6..±36 st" }, { n: "Time-stretch dead zone and slope", loc: "controller.cc:242-244", v: "Dead zone 0.4–0.6, slope -45 st per unit, speed span ±24 st", what: "Coupling between formant shift and speech rate", range: "Dead zone 0..0.5, slope 0..60" }, { n: "Reference F0", loc: "lpc_speech_synth.h:40; lpc_speech_synth.cc:62", v: "100 Hz", what: "Center of the prosody contour (data normalized to it)", range: "Keep fixed (data-dependent). Expose prosody only" }, { n: "Excitation gain / clip", loc: "lpc_speech_synth.cc:100, 113", v: "×1.5, lattice output clamped ±2", what: "Drive / grit of the LPC filter", range: "Drive 0.5..4" }, { n: "Excitation pulse shape", loc: "plaits/resources/lookup_tables.py:188-217 (lpc_excitation_pu", v: "TI-style 40-sample chirp, minimum-phase, 32× upsampled", what: "Buzz character of voiced sounds", range: "Menu {TI chirp, impulse, saw}" }, { n: "Naive formant table", loc: "naive_speech_synth.cc:46-82", v: "5 vowels × 5 registers × 5 formants (MIDI note, amp/256)", what: "Vowel identities and register spread", range: "Editable / menu" }, { n: "Naive formant Q and colouration", loc: "naive_speech_synth.cc:93, 120, 155", v: "SVF Q 20. Pulse band-pass 800 Hz, Q 0.5, ×4", what: "Resonance sharpness, glottal tone", range: "Q 5..50. Colour 200..3000 Hz" }, { n: "Naive click", loc: "naive_speech_synth.cc:106, 111, 152-153", v: "50 ms, pitch ×0.5, F1 ×0.5 (currently never fires, see above)", what: "Plosive-like onset", range: "0..200 ms" }, { n: "SAM phoneme table", loc: "sam_speech_synth.cc:59-78", v: "9 vowels + 8 consonants, 3 formants (Hz/8, amp index)", what: "SAM vowel set", range: "Editable / menu" }, { n: "SAM formant shift span", loc: "sam_speech_synth.cc:98, 103", v: "1 + 2.5t (1..3.5×)", what: "Formant scaling range", range: "0.5..6×" }, { n: "SAM consonant length", loc: "sam_speech_synth.cc:125", v: "50 ms (currently never fires, see above)", what: "Consonant duration", range: "0..200 ms" }, { n: "SAM excitation HP", loc: "sam_speech_synth.cc:172", v: "min(16·f, 1)", what: "Brightness of the AUX buzz", range: "4..64" }, { n: "Envelope scaling vs HARMONICS", loc: "voice.cc:174-175", v: "clamp(2 - 6h, 0, 1)", what: "Whether the internal decay envelope bends pitch and vowel", range: 'Fixed curve, or expose "env amount"' }, { n: "Output gains", loc: "voice.cc:56", v: "OUT -0.7 (limiter), AUX 0.8", what: "Level / limiting", range: "0..1" }] },
  16: { name: "Swarm", group: "Noise & physical bank", exposed: [["note", "f0 = NoteToFrequency(note), the centre pitch of all voices (cc:56)."], ["harmonics", "Pitch spread: spread = H³ (cc:60-61). Each voice is pitch-offset by 48·expo·spread·rank semitones, where expo is the envelope's random value. On top of that, a static linear detune ×(1 + ran"], ["timbre", "Grain density/rate: the per-block phase increment is density = NoteToFrequency(120·T)·0.025·12 (cc:58-59). In Hz this is about 0.0251·mtof(120·T)·fm."], ["morph", "Grain size: size_ratio = 0.25·2^(7·(1−M)) (cc:62-63), multiplied by 0.97 for each successive voice (cc:82). Below 1 the voice is in glissando mode (pitch ramps linearly, in semitones, from t"], ["accent", "Not used."], ["trigger", "Unpatched: free cloud. Patched: burst restart on each rising edge (see above). HIGH is ignored."]], hidden: [{ n: "Voice count kNumSwarmVoices", loc: "engine/swarm_engine.h:44", v: "8", what: "Thickness of the swarm and CPU cost. Per-voice gain is 1/N.", range: "1–32 (integer)" }, { n: "Voice rank layout", loc: "engine/swarm_engine.cc:43-46", v: "n = (8−1)/2, which is 3 because of integer division. rank = (i−3)/3, g", what: "Spread is asymmetric: voice 7 overshoots upward. Exposing a symmetry/skew control (or a true n = 3.5) would recentre it.", range: "skew −1…+1" }, { n: "Max pitch-spread depth", loc: "engine/swarm_engine.h:217", v: "48 semitones × expo × spread × rank", what: "Width of the random pitch cloud at full HARMONICS.", range: "0–96 semitones" }, { n: "Static linear detune", loc: "engine/swarm_engine.h:219-220", v: "rank·(rank+0.01)·spread·0.25", what: "Always-on chorus-like detune. Always positive (roughly rank²), so the outer voices go sharp.", range: "0–1.0" }, { n: "Spread curve exponent", loc: "engine/swarm_engine.cc:60-61", v: "H³", what: "Response curve of the HARMONICS knob.", range: "exponent 1–4" }, { n: "Density range", loc: "engine/swarm_engine.cc:58-59", v: "mtof(T·120)·0.025", what: "Lowest and highest grain rates.", range: "span 60–140 semitones; scale 0.005–0.1" }, { n: "Grain-size range", loc: "engine/swarm_engine.cc:62-63", v: "0.25·2^((1−M)·84/12)", what: "The sizes MORPH sweeps between, and where the grain/glide crossover falls.", range: "base 0.1–1; span 36–120 semitones" }, { n: "Per-voice size ratio", loc: "engine/swarm_engine.cc:82", v: "×0.97 per voice", what: "Staggers the grain sizes so voices don't all cross between grain and glide modes at once.", range: "0.8–1.0" }, { n: "Free-run grain duration randomisation", loc: "engine/swarm_engine.h:82", v: "fm = 0.5 + 1.5·rand", what: "How irregular grain timing is in free mode.", range: "min 0.1–1, span 0–4" }, { n: "Burst start speed", loc: "engine/swarm_engine.h:64-65", v: "phase = 0.5, fm = 16", what: "Attack speed of a triggered burst, and whether it starts at the window peak.", range: "fm 1–64; start phase 0–1" }, { n: "Burst deceleration", loc: "engine/swarm_engine.h:80", v: "fm ×= 0.8 + 0.2·rand per grain", what: "How fast a burst slows down and freezes.", range: "factor 0.5–1.0 (≥1 gives a sustaining burst)" }, { n: "Grain window shape", loc: "engine/swarm_engine.h:101-104", v: "Raised-cosine (Hann), width 2/size_ratio", what: "Grain envelope character.", range: "Selectable window shape: Hann/Tukey/expo (menu)" }, { n: "Glide vs. step pitch", loc: "engine/swarm_engine.h:91-95", v: "Pitch glides in glide mode and steps in grain mode. Grain mode uses un", what: "In grain mode, positive-rank voices only go up and negative-rank voices only go down.", range: "Toggle for a bipolar grain pitch" }, { n: "Oscillator waveforms", loc: "engine/swarm_engine.h:129-187, 222-223", v: "OUT = saw, AUX = sine", what: "Output timbres.", range: "Menu, e.g. saw/square/tri/sine for each output" }] },
  17: { name: "Filtered noise", group: "Noise & physical bank", exposed: [["note", "Filter frequency f0 = NoteToFrequency(note) for the OUT filter and AUX band-pass 1 (cc:63)."], ["harmonics", "Two jobs: (1) the OUT filter mode, crossfaded LP→BP→HP. Gains are lp = max(1−2H, 0), bp = 1−2·\\"], ["timbre", "Noise clock rate: clock_f = NoteToFrequency(T·(128−L) + L), with L = 0 if TRIG is unpatched and −24 if patched (cc:66-70). Noise 2 clocks at clock_f·f1/f0 (cc:74). Above fn 0.25 (about 12 kH"], ["morph", "Resonance of all three filters: q = 0.5·2^(10·M) (cc:71). Gain is normalised by 1/√((0.5+q)·40·f0) (cc:88)."], ["accent", "Not used."], ["trigger", "Rising edge resyncs the noise clocks (cc:72-74, clocked_noise.h:59-61). Patching it widens TIMBRE's range."]], hidden: [{ n: "f1 offset span", loc: "engine/noise_engine.cc:64-65", v: "±24 semitones (H·48 − 24)", what: "Interval between the two AUX band-passes.", range: '±0–48 semitones, or a separate "f1 interval" knob' }, { n: "Coupling of filter mode and f1 to HARMONICS", loc: "engine/noise_engine.cc:65, 79-80", v: "Both are driven by HARMONICS", what: "They could be split into two independent controls: OUT mode and AUX interval.", range: "Separate 0..1 controls" }, { n: "Clock range", loc: "engine/noise_engine.cc:66-70", v: "low note 0 (free) or −24 (triggered), high note 128", what: 'Lowest S&H rate: how "steppy" or bit-crushed the noise can get.', range: "low −48…+24, high 96–140" }, { n: "Noise-2 clock tracking", loc: "engine/noise_engine.cc:74", v: "clock_f·f1/f0 (ratio-locked)", what: "Noise 2's clock follows the f1 interval. A tracking amount of 0 would make both clocks equal.", range: "tracking 0–1" }, { n: "Q range", loc: "engine/noise_engine.cc:71", v: "0.5·2^(120·M/12)", what: "Lowest and highest resonance.", range: "base 0.3–1; span 60–140 semitones" }, { n: "Q loudness compensation", loc: "engine/noise_engine.cc:88", v: "1/√((0.5+q)·40·f0)", what: "How much resonant settings are turned down. This is also pitch-dependent: lower f0 gives more gain.", range: "compensation amount 0–1 (blend with unity)" }, { n: "AUX band-pass mix", loc: "engine/noise_engine.cc:97-98", v: "BP1 + BP2 at 1:1", what: "Balance between the two AUX bands.", range: "−1…+1 balance" }, { n: "White-noise blend above the clock threshold", loc: "noise/clocked_noise.h:69-70", v: "starts at fn 0.25, slope 4", what: "Where clocked noise gives way to plain white noise at the top of TIMBRE. Mostly a smoothing measure, but audible.", range: "threshold 0.1–0.5" }, { n: "Filter structures", loc: "engine/noise_engine.cc:95-98", v: "OUT: 2-pole multimode. AUX: two 2-pole BPs", what: "Slope and character of the filters.", range: "Menu: 2-pole/4-pole; LP/BP/HP/notch for AUX" }] },
  18: { name: "Particle", group: "Noise & physical bank", exposed: [["note", "f0 = NoteToFrequency(note): the centre frequency of the per-impulse band-passes and the cutoff of the OUT post low-pass (cc:56, 89)."], ["harmonics", "Frequency randomisation: spread = 48·H² semitones (cc:65). Each impulse's BP is set to f0·2^(spread·u/12), u ∈ [−1, 1], capped at fn 0.25 (particle.h:68-71)."], ["timbre", "Density: d_sqrt = NoteToFrequency(60 + 72·T²) and per-particle probability per sample = d_sqrt²/6 (cc:57-59). Impulse amplitude is u/density ∈ [0, 1) (gain = 1/density, cc:60)."], ["morph", "Bipolar. M < 0.5: diffusion = (1−2M)². Diffuser wet amount = 0.8·diffusion² and reverb time rt = 0.25 + 0.5·diffusion (cc:66-70, 92-96). The filter Q stays at 1.5. M ≥ 0.5: no diffusion; Q ="], ["accent", "Not used."], ["trigger", "Rising edge forces a 6-particle strike (see above). HIGH is ignored."]], hidden: [{ n: "Particle count kNumParticles", loc: "engine/particle_engine.h:38", v: "6", what: "Polyphony of resonant pings, and the number of simultaneous strike pings. Density is divided by N, so the total rate doesn't change.", range: "1–16 (integer)" }, { n: "Density mapping", loc: "engine/particle_engine.cc:57-59", v: "mtof(60 + 72·T²) squared, /N", what: "Lowest and highest impulse rates, and the TIMBRE curve.", range: "base note 36–84, span 48–96, exponent 1–3" }, { n: "Impulse amplitude distribution", loc: "noise/particle.h:65-66", v: "s = u/density, uniform in (0, 1], unipolar", what: "Dynamic variation between pings; always positive.", range: 'Menu: uniform/fixed/bipolar, plus a "velocity randomness" 0–1' }, { n: "Pitch-spread depth and curve", loc: "engine/particle_engine.cc:65", v: "48·H² semitones, uniform distribution", what: "Width of the random pitch field.", range: "0–96 semitones. Quantise to scale (menu)" }, { n: "Ping frequency ceiling", loc: "noise/particle.h:70", v: "fn 0.25 (about 12 kHz)", what: "Highest ping pitch.", range: "0.1–0.45" }, { n: "Q range (MORPH ≥ 0.5)", loc: "engine/particle_engine.cc:61-64", v: "Q = 0.5 + (2^((M−0.5)·120/12))², i.e. 1.5–1024.5", what: "Ring time and pitchedness of each ping.", range: "max Q 10–4000" }, { n: "Per-ping gain compensation", loc: "noise/particle.h:72", v: "0.5/√(q·f·√density)", what: "Keeps loudness roughly constant across Q, pitch and density. Its strength is a tonal balance choice.", range: "compensation amount 0–1" }, { n: "Post low-pass on OUT", loc: "engine/particle_engine.cc:89-90", v: "Svf LP, cutoff = min(f0, 0.49), Q 0.5", what: "Strongly darkens pings above the note. With wide spread, the upper pings are heavily attenuated.", range: "cutoff offset −24…+48 semitones relative to f0; Q 0.5–4; bypass switch" }, { n: "Diffusion curve", loc: "engine/particle_engine.cc:66-70, 92-94", v: "diffusion = (1−2M)²; wet = 0.8·diffusion²", what: "How fast the reverb fades in on the left half of MORPH.", range: "max wet 0–1; exponent 1–4" }, { n: "Diffuser reverb time", loc: "engine/particle_engine.cc:94", v: "rt = 0.5·diffusion + 0.25", what: "Feedback around the diffuser loop, i.e. decay length.", range: "0–0.95 (could be decoupled from wet)" }, { n: "Diffuser all-pass coefficient", loc: "fx/diffuser.h:69", v: "kap = 0.625", what: "Density and smear of the diffusion.", range: "0.3–0.8" }, { n: "Diffuser loop damping", loc: "fx/diffuser.h:70, 85", v: "one-pole LP coefficient klp = 0.75", what: "Brightness of the reverb tail.", range: "0.1–1.0" }, { n: "Diffuser delay lengths", loc: "fx/diffuser.h:54-60", v: "126, 180, 269, 444 (input APs); 1653, 2010 (loop APs); 3411 (loop dela", what: "Room size and colouration.", range: 'single "size" scaler 0.25–2×' }, { n: "Diffuser modulation", loc: "fx/diffuser.h:45, 82, 84", v: "LFO 0.3 Hz; ap4 at 400 ± 43 samples; loop delay at 3070 ± 340 samples", what: "Chorus-like shimmer in the tail.", range: "rate 0.05–3 Hz; depth 0–2×" }, { n: "Diffuser loop/output gain", loc: "fx/diffuser.h:90-92", v: "Wet is written ×2.0; out = in + amount·(wet − in)", what: "Wet level relative to dry.", range: "wet gain 0.5–4" }] },
  19: { name: "Inharmonic string", group: "Noise & physical bank", exposed: [["note", "f0 = NoteToFrequency(note). Delay = 1/f0 samples, clamped to [4, 1020] (string.cc:90-91)."], ["harmonics", '"Structure", mapped to a nonlinearity amount x (string_voice.cc:107-109). H < 0.24: x = (H−0.24)·4.166 ∈ [−1, 0), curved bridge with amount −x. 0.24–0.26: 0 (pure harmonic string, dead zone)'], ["timbre", "Brightness b = T² (string_engine.cc:82). Excitation LP cutoff = min(4f0·2^((b(2−b)−0.5)·72/12), 0.499), which runs from f0/2 to 32·f0 (string_voice.cc:72-79). Adds 24·b semitones to the in-l"], ["morph", "Damping d. The in-loop LP cutoff sits 12 + 60·d² + 24·b semitones above f0, capped at 84 (string.cc:104-107). For d ≥ 0.95 it crossfades to infinite sustain: b → 1, cutoff → 0.4999 (string.c"], ["accent", "Pushes brightness and damping toward 1 by 25%·accent: b += 0.25·A·(1−b), d += 0.25·A·(1−d) (string_voice.cc:67-68). In sustain mode it also scales dust amplitude by A (string_voice.cc:85). I"], ["trigger", "Unpatched: dust-excited sustain on one string. Patched: noise burst plus 3-voice round-robin on each rising edge."]], hidden: [{ n: "Polyphony kNumStrings", loc: "engine/string_engine.h:37", v: "3", what: "How many strings ring over each other.", range: "1–8 (integer)" }, { n: "Pitch-hold lookback for released strings", loc: "engine/string_engine.cc:64", v: "14 blocks (about 3.5 ms)", what: "Mostly a fix for CV/gate lag; can be fixed at 0 in software.", range: "0–16 blocks (or hide)" }, { n: "Excitation type", loc: "engine/string_engine.cc:77-78; string_voice.cc:82-100", v: "sustain = Dust, trigger = white-noise burst", what: "Exciter character.", range: "Menu: noise burst / dust / impulse / plectrum, with sustain independent of patch" }, { n: "Burst length", loc: "physical_modelling/string_voice.cc:78", v: "1/f0 samples (one period)", what: 'Pluck "fatness" and noisiness.', range: "0.1–4 periods" }, { n: "Burst excitation level", loc: "physical_modelling/string_voice.cc:93", v: "uniform ±1, not accent-scaled", what: "Strike level (pluck velocity).", range: "0–2, accent-scaled" }, { n: "Excitation LP mapping", loc: "physical_modelling/string_voice.cc:72-77", v: "base = 4·f0, range = 72 semitones, curve b(2−b)−0.5; Q = 1.0 (sustain)", what: "Pluck/bow brightness range and resonance of the exciter.", range: "base 1–16× f0; range 24–96 semitones; Q 0.5–4" }, { n: "Dust density curve", loc: "physical_modelling/string_voice.cc:65, 83", v: "dust_f = 0.00005 + 0.99995·T⁸", what: "Grit rate of the bowed/sustain mode. Separate from brightness.", range: "min rate 0.1–100/s; independent density knob" }, { n: "Dust amplitude scaling", loc: "physical_modelling/string_voice.cc:85", v: "·(8 − 6·dust_f)·accent", what: "Sustain excitation level, i.e. how hard the string is driven.", range: "1–16" }, { n: "Accent → brightness/damping", loc: "physical_modelling/string_voice.cc:67-68", v: "0.25", what: "Velocity sensitivity of tone and decay.", range: "0–1" }, { n: "Structure zone mapping", loc: "physical_modelling/string_voice.cc:107-109", v: "bridge zone below 0.24, dead zone 0.24–0.26, dispersion above 0.26; sl", what: 'Split point and width of the "clean" zone.', range: "split 0.1–0.9; dead zone 0–0.2 (or expose bridge and dispersion as two knobs)" }, { n: "Damping filter cutoff law", loc: "physical_modelling/string.cc:104-107", v: "12 + 60·d² + 24·b semitones above f0, max 84", what: "Overall decay range and how much brightness lengthens high partials.", range: "offset 0–24; damping span 24–96; brightness span 0–48" }, { n: "Damping filter Q", loc: "physical_modelling/string.cc:117", v: "0.5 (SVF LP in loop)", what: 'Resonant colouring of the decay. Above 0.707 a "body" peak appears.', range: "0.5–2" }, { n: "Infinite-sustain threshold", loc: "physical_modelling/string.cc:110-115", v: "starts at d = 0.95, slope 20", what: "Where MORPH switches into a never-decaying string.", range: "0.8–1.0, or an off switch" }, { n: "Dispersion stretch point", loc: "physical_modelling/string.cc:125", v: "x(2−x)·0.225", what: "Share of the delay spent in the all-pass, i.e. the amount of inharmonic stretch.", range: "0–0.45" }, { n: "Dispersion all-pass gain", loc: "physical_modelling/string.cc:138", v: "−0.618·x/(0.15+x)", what: "Strength of the frequency-dependent delay (stiffness).", range: "−0.95…+0.95" }, { n: "Dispersion tuning correction", loc: "physical_modelling/string.cc:126-127, 158", v: "(160/48000)·delay clamped to [1, 2.1]; factor (0.408 − 0.308·sp)", what: 'Keeps the fundamental in tune as stiffness rises. Exposing it as "detune by stiffness" is optional.', range: "0–1 correction amount" }, { n: "Delay-jitter noise", loc: "physical_modelling/string.cc:129-133, 149-151", v: "starts at x > 0.75; amount (4(x−0.75))²·0.1; noise one-pole coefficien", what: 'Rough, noisy, "broken string" pitch instability.', range: "threshold 0.5–1; depth 0–0.3; colour 0.01–1" }, { n: "Curved-bridge depth", loc: "physical_modelling/string.cc:136", v: "x²·0.01", what: "Strength of the sitar buzz.", range: "0–0.05" }, { n: "Curved-bridge threshold and asymmetry", loc: "physical_modelling/string.cc:170-172", v: "threshold 0.025; sign +1 / −1.5", what: "Amplitude where the buzz starts; asymmetry between positive and negative swings.", range: "threshold 0–0.2; asymmetry −3…+3" }, { n: "DC blocker in loop", loc: "physical_modelling/string.cc:57", v: "coefficient 1 − 20/48000 (about 3 Hz)", what: "Mostly technical, but it also adds a little low-frequency loss.", range: "(optional) 1–50 Hz" }] },
  20: { name: "Modal resonator", group: "Noise & physical bank", exposed: [["note", "f0 = NoteToFrequency(note). It is then divided by a stretch compensation so that the 3rd mode stays at 3·f0 when stiffness is non-zero (resonator.cc:80-81, 59-70)."], ["harmonics", '"Structure" s, one-pole smoothed with coefficient 0.01 per block (≈25 ms, modal_engine.cc:57). Stiffness comes from lut_stiffness(s) (resources/lookup_tables.py:148-168). s < 0.25: −(0.25−s)'], ["timbre", "Brightness b. Exciter LP cutoff = min(f·2^((b(2−b)−0.5)·range/12), 0.499), where f = 2·f0 and range = 60 semitones when triggered (about 0.35·f0 … 11.3·f0), or f = 4·f0 and range = 36 when s"], ["morph", "Damping d. Base q = 500·(2^(79.7·d/12))². Mode Q = 1 + f_mode·q (resonator.cc:85-86, 107), so the decay time is about the same for all modes before q_loss. Approximate T60 of the fundamental"], ["accent", "b += 0.25·A·(1−b) and d += 0.25·A·(1−d) (modal_voice.cc:66-67). Strike amplitude is (0.12 + 0.08·A)·(1 − 0.5·d)·2^(24·c²/12)/c, with c the normalised exciter cutoff (modal_voice.cc:85-87). S"], ["trigger", "Unpatched: dust sustain. Patched: one impulse per rising edge."]], hidden: [{ n: "Number of modes kMaxNumModes (resolution)", loc: "physical_modelling/resonator.h:36; modal_voice.cc:49", v: "24 (processed in batches of 4)", what: "Richness of the spectrum and CPU cost.", range: "4–64 (integer, multiple of 4 in this implementation)" }, { n: "Excitation/pickup position", loc: "physical_modelling/modal_voice.cc:49; resonator.cc:44-52", v: "0.015. Mode amplitude a_n = 0.25·(0.5 + 0.5·cos(2π·0.015·n)): 0.25 at ", what: "Comb-like spectral tilt/notches, like Rings' POSITION. Larger values put nulls in the spectrum.", range: "0–0.5 (recompute the amplitude table when it changes)" }, { n: "Exciter type", loc: "physical_modelling/modal_voice.cc:77-89", v: "sustain = Dust, trigger = single impulse", what: "Exciter character.", range: "Menu: impulse / noise burst / dust / mallet (with a sustain toggle independent o" }, { n: "Exciter LP mapping", loc: "physical_modelling/modal_voice.cc:69-74", v: "trigger: base 2·f0, range 60 semitones, Q 1.5. Sustain: base 4·f0, ran", what: "Mallet hardness range and how resonant the click is.", range: "base 0.5–16× f0; range 24–96 semitones; Q 0.5–4" }, { n: "Strike amplitude law", loc: "physical_modelling/modal_voice.cc:85-87", v: "(0.12 + 0.08·A)·(1 − 0.5·d)·2^(24·c²/12)/c", what: 'Strike level, velocity sensitivity, and the "damped means quieter" coupling.', range: "base 0.05–0.5; velocity 0–0.3; damping coupling 0–1" }, { n: "Dust density and amplitude", loc: "physical_modelling/modal_voice.cc:64, 78-80", v: "dust_f = 0.00005 + 0.99995·T⁴; amplitude ×(4 − 3·dust_f)·A", what: "Grain rate of sustain excitation (tied to brightness) and its level.", range: "independent density 0.1/s–48k/s; gain 1–8" }, { n: "Accent → brightness/damping", loc: "physical_modelling/modal_voice.cc:66-67", v: "0.25", what: "Velocity sensitivity of tone and decay.", range: "0–1" }, { n: "Stiffness curve (lut_stiffness)", loc: "plaits/resources/lookup_tables.py:148-168; used at resonator", v: "zones <0.25 / 0.25–0.3 / 0.3–0.9 / 0.9–1 with the constants above (−0.", what: "Inharmonicity map: compressed → harmonic → stiff bar → bell → sparse clusters.", range: "Expose stiffness directly (−0.1…+2), or allow a user-drawn curve" }, { n: "Stiffness decay per mode", loc: "physical_modelling/resonator.cc:63-67, 124-130", v: "×0.93 (negative) / ×0.98 (positive)", what: "How quickly the partial stretch saturates at high mode numbers (bar versus bell spacing).", range: "0.85–1.0" }, { n: "Pitch-anchor mode", loc: "physical_modelling/resonator.cc:81", v: "3 (third partial held at 3·f0)", what: "Which partial stays in tune as stiffness changes; the perceived pitch shift.", range: "1–8 (integer)" }, { n: "Structure slew", loc: "engine/modal_engine.cc:57", v: "one-pole 0.01 per block (τ about 25 ms)", what: "Smoothness of HARMONICS sweeps; fast modulation gives zipper-free glides.", range: "0.001–1" }, { n: "Damping → Q law", loc: "physical_modelling/resonator.cc:85-86", v: "q = 500·2^(2·79.7·d/12)", what: "Shortest and longest decay (about 23 ms to over 200 s T60).", range: "base 50–5000; span 40–100 semitones" }, { n: "Mode Q frequency scaling", loc: "physical_modelling/resonator.cc:107", v: "Q_n = 1 + f_n·q (constant decay time across modes)", what: "Whether high modes decay at the same rate as low ones (before q_loss).", range: "exponent on f_n 0–1.5" }, { n: "Brightness → high-mode loss", loc: "physical_modelling/resonator.cc:89, 132", v: "q_loss = b(2−b)·0.85 + 0.15, multiplied cumulatively per mode", what: "How much faster upper modes die: wood versus metal.", range: "floor 0.01–1; span 0–1" }, { n: "Brightness reduction by structure/damping", loc: "physical_modelling/resonator.cc:87-88", v: "×(1 − 0.3·s)·(1 − 0.3·d)", what: "Coupling that keeps stiff or long-decay settings from getting harsh.", range: "0–0.6 each" }] },
  21: { name: "Bass drum", group: "Drum bank", exposed: [["Note", "Both outputs: resonator / oscillator frequency f0 (engine/engine.h:39). OUT: the overdrive amount fades out with pitch, ×max(1−16·f0,0), so it reaches 0 above about 2.99 kHz (bass_drum_engin"], ["TIMBRE (OUT)", '"Tone". One-pole LP coefficient min(4·f0·2^(9·timbre), 1) (analog_bass_drum.h:93-95): the cutoff sweeps 9 octaves up from about 0.64·f0 Hz, and the filter becomes a bypass once the coefficie'], ["TIMBRE (AUX)", "Same tone LP law (synthetic_bass_drum.h:154-156). Also sets the transient (click + noise) level, transient_level = timbre (l.157, l.213)."], ["MORPH (OUT)", "Decay. Resonator base Q q = 1500·2^(80·morph/12) (l.92), applied as SVF Q = 1 + q·f (l.159). Amplitude τ runs from about 10 ms to about 1.01 s, exponential in morph. In drone mode the level "], ["MORPH (AUX)", "Decay. The value is squared first (l.141). Body envelope τ = 20 ms·2^(5·morph²) runs from 20 ms to 640 ms (l.151-152). While triggered, it also sets dirtiness = 0.4 − 0.25·morph² (bass_drum_"], ["HARMONICS (OUT)", "Split into three zones (bass_drum_engine.cc:56-59). Attack-FM amount min(4h,1) covers h 0..0.25. Self-FM amount clamp(4h−1,0,1) covers h 0.25..0.5. Drive max(2h−1,0)·max(1−16f0,0) covers h 0"], ["HARMONICS (AUX)", "While triggered: FM-envelope amount min(2h,1) (h 0..0.5) gives a pitch sweep of up to 1+3.5·amount = 4.5× f0. FM-envelope decay max(2h−1,0), squared, sets τ = 8 ms·(1+4·x²) from 8 to 40 ms ("], ["Accent", "OUT: exciter pulse height 3 + 7·accent (analog_bass_drum.h:102). This is a nonlinear dynamic because of the diode clipper and overdrive. AUX: initial body and transient envelope level 0.3 + "], ["Trigger", "Rising edge strikes. Unpatched selects drone mode (see above). HIGH is ignored."]], hidden: [{ n: "HARMONICS zone split (attack-FM / self-FM / drive)", loc: "engine/bass_drum_engine.cc:56-59", v: "×4, (×4)−1, (×2)−1", what: "One knob drives three effects in sequence. A port could expose them as independent sliders.", range: "3 separate 0..1 controls" }, { n: "Overdrive floor and depth", loc: "engine/bass_drum_engine.cc:76", v: "0.5 + 0.5·drive", what: "OUT is always lightly saturated (drive 0.5, small-signal gain ≈1.07). Depth sets the maximum grit.", range: "floor 0..0.8, depth 0..0.5" }, { n: "Drive pitch roll-off", loc: "engine/bass_drum_engine.cc:59", v: "1 − 16·f0", what: "Removes the overdrive on high-pitched kicks", range: "slope 0..32" }, { n: "Overdrive curve", loc: "fx/overdrive.h:50-56", v: "pre-gain 0.5d → 24d⁵ blended by d², post-gain 1/SoftClip(0.33 + d(2−d)", what: "Shape and maximum gain (24) of the soft-clip drive, with auto make-up gain", range: "max pre-gain 4..48" }, { n: "Exciter pulse width", loc: "drums/analog_bass_drum.h:85", v: "1 ms (48 samples)", what: "Length of the strike, from click to thud", range: "0.2–5 ms" }, { n: "Exciter pulse height law", loc: "drums/analog_bass_drum.h:102", v: "3 + 7·accent", what: "Base strike strength and accent depth", range: "base 1–6, depth 0–12" }, { n: "Pulse tail decay", loc: "drums/analog_bass_drum.h:87, 119", v: "τ = 0.2 ms", what: "Tail of the exciter after the flat top", range: "0.05–2 ms" }, { n: "Pulse differentiator + DC leak", loc: "drums/analog_bass_drum.h:88, 127-128", v: "LP coeff 1/(0.1 ms·SR) (≈1.8 kHz). Output (pulse − lp) + 0.044·pulse", what: "Spikiness versus body of the excitation (an HP'd edge plus a little sustained push)", range: "filter time 0.03–1 ms, leak 0–0.2" }, { n: "Diode clipper", loc: "drums/analog_bass_drum.h:65-72, 128, 147", v: "x≥0: linear. x<0: 0.7·2x/(1+", what: "2x", range: ")" }, { n: "Attack-FM pulse length", loc: "drums/analog_bass_drum.h:86", v: "6 ms (smoothed with the 0.1 ms LP, l.144)", what: 'Duration of the initial pitch-up "boing"', range: "1–30 ms" }, { n: "Attack-FM depth", loc: "drums/analog_bass_drum.h:150", v: "1.7 (f × 2.7 max)", what: "Size of the initial pitch spike", range: "0–4" }, { n: "Retrigger pulse", loc: "drums/analog_bass_drum.h:89, 136, 139, 162", v: "−0.8 at the end of the FM pulse, decays with τ = 50 ms, injected as −0", what: "A second slow push into the resonator about 6 ms in (extra low thump / DC sag)", range: "amp 0–2, τ 10–200 ms, injection 0–0.5" }, { n: 'Self-FM "punch"', loc: "drums/analog_bass_drum.h:147, 151", v: "punch = 0.7 + Diode(10·lp_out − 1). Depth 0.08", what: "Amplitude-dependent pitch (pitch droops as the hit decays). In drone mode it is quadrature self-FM.", range: "offset 0–1.5, gain 2–30, depth 0–0.3" }, { n: "Resonator decay law", loc: "drums/analog_bass_drum.h:92, 159", v: "base q 1500, span 80 semitones, SVF Q = 1 + q·f", what: "Shortest and longest decay (τ ≈ 10 ms … 1.01 s)", range: "base 300–5000, span 40–100 st" }, { n: "Tone LP law", loc: "drums/analog_bass_drum.h:93-95", v: "coeff 4·f0·2^(tone·108/12), clamped at 1", what: "Lowest cutoff (×4 f0) and sweep range (9 octaves)", range: "base ×1–×16, span 48–120 st" }, { n: "Click leak law", loc: "drums/analog_bass_drum.h:96, 167", v: "0.08·(tone + 0.25)", what: "How much raw exciter reaches the output", range: "0–0.3" }, { n: "AUX: decay squaring and body decay law", loc: "drums/synthetic_bass_drum.h:141, 151-152", v: "morph², τ = 20 ms·2^(−(−60·morph²)/12) = 20–640 ms", what: "Decay range and curve", range: "base 5–50 ms, span 24–84 st" }, { n: "AUX: body hold", loc: "drums/synthetic_bass_drum.h:162, 196-201", v: "1 ms (both envelopes hold before decaying)", what: "Attack plateau", range: "0–10 ms" }, { n: "AUX: phase reset/hold", loc: "drums/synthetic_bass_drum.h:163, 184-187", v: "Phase held at 0.25 for 1.3 ms", what: "Start phase (0.25 = zero crossing of the distorted sine) and the silent gap before the body", range: "phase 0–1, hold 0–5 ms" }, { n: "AUX: FM envelope depth", loc: "drums/synthetic_bass_drum.h:189", v: "3.5 (×4.5 max pitch)", what: "Pitch sweep depth", range: "0–8" }, { n: "AUX: FM envelope time law", loc: "drums/synthetic_bass_drum.h:148-149", v: "τ = 8 ms·(1 + 4·x²), 8–40 ms", what: "Pitch sweep length", range: "base 2–20 ms, factor 0–10" }, { n: "AUX: transient envelope", loc: "drums/synthetic_bass_drum.h:153", v: "τ = 5 ms", what: "Length of the click/noise burst", range: "1–30 ms" }, { n: "AUX: envelope smoothing", loc: "drums/synthetic_bass_drum.h:203-206", v: "ONE_POLE coeff 0.1 (≈805 Hz, τ ≈ 0.2 ms) on body, transient and FM env", what: "Attack softness (rounds the instant attack)", range: "0.01–1" }, { n: "AUX: click generator", loc: "drums/synthetic_bass_drum.h:51, 55-57", v: "Step input → SLOPE rise 0.5 / fall 0.1 → minus one-pole (0.04, ≈312 Hz", what: "Click brightness and ring", range: "LP 1–15 kHz, Q 0.5–5, HP 0.01–0.2" }, { n: "AUX: attack-noise band", loc: "drums/synthetic_bass_drum.h:79-82", v: "Uniform noise, LP 0.05 (≈392 Hz) minus LP 0.005 (≈38 Hz)", what: 'Noise color of the transient (a low "thwack")', range: "LP 100 Hz–5 kHz, HP 10–500 Hz" }, { n: "AUX: dirtiness law (triggered)", loc: "engine/bass_drum_engine.cc:87-89", v: "0.4 − 0.25·morph²", what: "Waveshape grit and pitch wobble of the triggered body. A good candidate to decouple from MORPH.", range: "independent 0–1" }, { n: "AUX: dirtiness pitch roll-off", loc: "drums/synthetic_bass_drum.h:146", v: "1 − 8·f0", what: "Removes dirtiness on high notes", range: "0–16" }, { n: "AUX: phase-noise color", loc: "drums/synthetic_bass_drum.h:172", v: "White −0.5..0.5 → one-pole 0.002 (≈15 Hz), scaled by dirtiness", what: "Rate/roughness of the pitch jitter", range: "0.0005–0.05" }, { n: "AUX: distorted-sine shape", loc: "drums/synthetic_bass_drum.h:114-122", v: "Triangle t → 2t/(1+", what: "t", range: "), crossfaded with a clean sine by (1−dirtiness)" }, { n: "AUX: transistor VCA", loc: "drums/synthetic_bass_drum.h:124-127, 212", v: "s' = (s − 0.6)·g. Output 3s'/(2+", what: "s'", range: ") + 0.3·g, subtracted from the mix (polarity flip)" }, { n: "AUX: accent law", loc: "drums/synthetic_bass_drum.h:161", v: "0.3 + 0.7·accent", what: "Velocity range", range: "base 0–1" }] },
  22: { name: "Snare drum", group: "Drum bank", exposed: [["Note", "OUT: mode frequencies f0·{1,2,3.18,4.16,5.62} (each clamped to 0.499) and noise BPF at 16·f0 with Q 1+1.5·f_noise (analog_snare_drum.h:104-109, 128-131). AUX: osc 1 at f0, osc 2 at 1.47·f0, "], ["TIMBRE (OUT)", '"Tone": the mode gain balance (analog_snare_drum.h:111-126). For tone < 2/3 (808 mode), t = 1.5·tone, g0 = 1.5 + 4.5(1−t)², g1 = 2t + 0.15, and modes 2–4 are 0. For tone ≥ 2/3 (extended), t '], ["TIMBRE (AUX)", '"FM amount", squared (l.81). Pitch sweep f = f0·(1 + 4·fm²·env) with env τ = 7 ms (l.87, 147), up to 5× f0. Lengthens the drum decay by up to ×2 (−12·fm² semitones in the decrement, l.82-84)'], ["MORPH (OUT)", "Decay, shaped as decay_xt = d − d² + d³ (l.77). Shell base Q q = 2000·2^(84·decay_xt/12) (l.80). Mode 0 uses SVF Q 1+q·f, modes 1–4 use 1+0.25·q·f (l.106-108), giving τ ≈ 13 ms…1.7 s for mod"], ["MORPH (AUX)", "Decay. Drum τ = 15 ms·2^(6·decay_xt + fm² − 7·snappy/12) (l.82-84), about 15 ms…960 ms at fm = snappy = 0. Snare τ = 10 ms·2^(5·d + 7·snappy/12) (l.85-86), 10…320 ms (×1.5 at snappy 1). Snar"], ["HARMONICS (OUT)", '"Snappy". Remapped clamp(1.1·h − 0.05, 0, 1) (l.85-86), giving dead zones at both ends. Noise gain 2·snappy (l.172). Shell multiplied by (1 − snappy) (l.178). The raw h sets the exciter leak'], ["HARMONICS (AUX)", '"Snappy". The raw h shortens the drum (−7 st) and lengthens the snare (+7 st) (l.82-86). It is then remapped 1.1h − 0.05 (l.89-90). Equal-power mix: drum √(1−s), snare √s (l.92-93). Snare LP'], ["Accent", "OUT: pulse height 3 + 7·accent (l.90). The shell is soft-clipped, so accent adds saturation. AUX: 0.3 + 0.7·accent for both envelopes (l.104). Drone level accent·morph."], ["Trigger", "Rising edge strikes. Unpatched selects drone mode."]], hidden: [{ n: "Mode frequency ratios (shell partials)", loc: "drums/analog_snare_drum.h:94-99", v: "{1.00, 2.00, 3.18, 4.16, 5.62}", what: "Inharmonicity of the drum shell", range: 'each 1–8 (or a "stretch" macro)' }, { n: "Number of modes", loc: "drums/analog_snare_drum.h:50", v: "5 (only 2 below tone 2/3)", what: "Shell complexity", range: "1–8 (integer)" }, { n: "Shell decay law", loc: "drums/analog_snare_drum.h:77, 80, 108", v: "decay_xt = d − d² + d³. Base q 2000, span 84 st. Upper modes ×0.25", what: "Decay range (13 ms–1.7 s), curve, and how fast the overtones die relative to the fundamental", range: "base 500–8000, span 48–100 st, upper ratio 0.05–1" }, { n: "808 / extended tone breakpoint", loc: "drums/analog_snare_drum.h:111, 119", v: "0.666667", what: "Where the extra modes start fading in", range: "0.3–1" }, { n: "808-mode gain law", loc: "drums/analog_snare_drum.h:113-116", v: "g0 = 1.5 + 4.5(1−t)², g1 = 2t + 0.15", what: "Fundamental-versus-2nd-mode balance", range: "coefficients ±50%" }, { n: "Extended-mode gain law", loc: "drums/analog_snare_drum.h:120-125", v: "g0 = 1.5−0.5t, g1 = 2.15−0.7t, g2..4 = t, t², t⁴", what: "Brightness roll-off of the upper modes (squaring cascade)", range: "exponent 1–4 per step" }, { n: "Exciter pulse", loc: "drums/analog_snare_drum.h:78-79, 90", v: "1 ms width, 0.1 ms tail, height 3 + 7·accent", what: "Strike length, strength and accent depth", range: "width 0.2–5 ms, tail 0.02–1 ms, depth 0–12" }, { n: "Exciter shaping", loc: "drums/analog_snare_drum.h:154, 158-160", v: "pulse LP coeff 0.75 (≈10.6 kHz). Mode 0 gets (pulse − lp) + 0.006·puls", what: "Edge-versus-body excitation, and fundamental-versus-overtone strike balance", range: "0.001–0.05 each" }, { n: "Exciter leak law", loc: "drums/analog_snare_drum.h:83, 164", v: "snappy(2−snappy)·0.1", what: "Raw click passed through each mode's output", range: "0–0.3" }, { n: "Shell saturation", loc: "drums/analog_snare_drum.h:166", v: "SoftClip(shell), unity pre-gain", what: "Shell compression and grit (very active at high accent)", range: "pre-gain 0.25–4" }, { n: "Noise source shape", loc: "drums/analog_snare_drum.h:169-170", v: "Uniform ±1, half-wave rectified (negatives → 0)", what: "Noise asymmetry / DC content (transistor-like)", range: "toggle or rectification 0–1" }, { n: "Noise envelope law", loc: "drums/analog_snare_drum.h:81-82, 91", v: "Start level 2.0. Decrement 0.0017·2^(−d·(50 + 10·snappy)/12) gives τ 1", what: "Snare-wire length range, and how snappy lengthens it", range: "base τ 3–40 ms, span 24–72 st, snappy add 0–24 st" }, { n: "Noise band-pass", loc: "drums/analog_snare_drum.h:128-131", v: "f = 16·f0 (clamped 0.499), Q = 1 + 1.5·f", what: "Snare-wire color (tracks pitch)", range: "ratio 4–40, Q 0.5–10" }, { n: "Noise / shell mix law", loc: "drums/analog_snare_drum.h:85-86, 172, 178", v: "snappy' = 1.1·s − 0.05. Noise ×2·snappy', shell ×(1 − snappy')", what: "Crossfade shape (linear, with dead zones)", range: "noise gain 0.5–4" }, { n: "Drone sine level", loc: "drums/analog_snare_drum.h:162", v: "0.25 × gain[i] × sustain gain", what: "Level of drone mode relative to strikes", range: "0.05–1" }, { n: "AUX: FM amount curve and depth", loc: "drums/synthetic_snare_drum.h:81, 147", v: "timbre² × 4 (up to ×5 pitch)", what: 'Pitch sweep depth ("pew")', range: "depth 0–10" }, { n: "AUX: FM envelope time", loc: "drums/synthetic_snare_drum.h:87", v: "τ = 7 ms", what: "Pitch sweep length (also the attack noise burst, see below)", range: "1–40 ms" }, { n: "AUX: drum decay law", loc: "drums/synthetic_snare_drum.h:82-84", v: "base τ 15 ms. Exponent −72·decay_xt − 12·fm² + 7·snappy semitones", what: "Body decay range and its coupling to FM and snappy", range: "base 5–50 ms, span 36–96 st, couplings ±24 st" }, { n: "AUX: drum tail threshold", loc: "drums/synthetic_snare_drum.h:124-126", v: "Below amplitude 0.03 the drum decays only every other sample (τ double", what: 'Long, quiet "tail" (two-slope envelope)', range: "threshold 0–0.2, tail rate ×0.25–1" }, { n: "AUX: snare decay law", loc: "drums/synthetic_snare_drum.h:85-86", v: "base τ 10 ms. Exponent −60·d − 7·snappy", what: "Wire decay range (10–320 ms)", range: "base 3–40 ms, span 24–84 st" }, { n: "AUX: snare hold", loc: "drums/synthetic_snare_drum.h:107, 127-131", v: "(0.04 + 0.03·d)·SR gives 40–70 ms", what: 'Flat "hold" stage before the wires decay (909 trait)', range: "0–150 ms" }, { n: "AUX: oscillator ratio", loc: "drums/synthetic_snare_drum.h:149", v: "1.47", what: "Interval between the two body oscillators (909 value)", range: "1.0–3.0" }, { n: "AUX: body mix", loc: "drums/synthetic_snare_drum.h:166-168", v: "DC −0.1, osc1 ×0.60, osc2 ×0.25", what: "Balance of the two body tones, plus an envelope-following DC thump", range: "each 0–1, DC −0.3–0.3" }, { n: "AUX: distorted-sine shape", loc: "drums/synthetic_snare_drum.h:65-68", v: "triangle offset −1.3, then 2t/(1+", what: "t", range: ")" }, { n: "AUX: drum LP", loc: "drums/synthetic_snare_drum.h:101, 170", v: "one-pole at 3·f0", what: "Body darkness", range: "ratio 1–10" }, { n: "AUX: snare noise band", loc: "drums/synthetic_snare_drum.h:95-100, 172-174", v: "Uniform 0..1 noise → SVF LP 35·f0, Q 0.5 + 2·snappy → one-pole HP 10·f", what: "Wire color (band tracks pitch) and resonance", range: "LP ratio 10–80, HP ratio 2–30, Q base 0.5–3" }, { n: "AUX: snare envelope add-ons", loc: "drums/synthetic_snare_drum.h:175", v: "(snare + 0.1)·(snare_amp + fm_env)", what: "The +0.1 DC gives a thump with the envelope. Adding fm_env gives a 7 ms extra noise burst at the attack.", range: "DC 0–0.3, burst 0–2" }, { n: "AUX: mix law", loc: "drums/synthetic_snare_drum.h:89-93", v: "snappy' = 1.1·s − 0.05. Drum √(1−s'), snare √s'", what: "Equal-power crossfade", range: "curve exponent 0.5–1" }, { n: "AUX: 909 reset coupling", loc: "drums/synthetic_snare_drum.h:139-156", v: "amount = clamp((0.125 − f0)·8, 0, 1)² · fm². Noise = (±1 ±1)·amount·0.", what: "Intermodulation / roughness between the two oscillators at low pitch with high FM", range: "depth 0–0.1, threshold 0–0.5" }, { n: "Accent law (both)", loc: "analog_snare_drum.h:90; synthetic_snare_drum.h:104", v: "3 + 7·a / 0.3 + 0.7·a", what: "Velocity range", range: "as BD" }] },
  23: { name: "Hi-hat", group: "Drum bank", exposed: [["Note", "Metallic noise rendered at 2·f0 (hi_hat.h:206). OUT: 6 squares at 2·f0·ratio, scaling linearly with pitch. Around note 56 (≈207 Hz) this matches the 808's nominal 414 Hz base. AUX: the pair "], ["TIMBRE", '"Tone". BPF and HPF cutoff 150 Hz·2^(6·tone), i.e. 150 Hz → 9.6 kHz, clamped to 16 kHz (l.209-211, 246). OUT BPF Q = 3 + 3·tone (3–6). AUX BPF Q = 1 (l.213). HPF Q = 0.5 on both (l.246).'], ["MORPH", "Decay. Main envelope τ = 6.94 ms·2^(7·morph) = 6.9 ms → 889 ms (l.196-197). AUX only: below envelope 0.5 it switches to the cut decay τ = 8.33 ms·2^(3·morph) = 8.3 → 67 ms (l.198-199, 240-24"], ["HARMONICS", '"Noisiness", squared (l.220). Crossfade out += n²·(noise − out) from band-passed metallic noise to uniform S&H noise in ±0.5, applied after the BPF (l.224-231). Raising it also lowers the S&'], ["Accent", "Envelope peak ×(0.3 + 0.7·accent) (l.202). On OUT this drives the SwingVCA saturation harder. Drone level accent·morph."], ["Trigger", "Rising edge fires the envelope. Unpatched selects drone."]], hidden: [{ n: "Metallic noise source (per output)", loc: "engine/hi_hat_engine.h:53-54", v: "OUT: SquareNoise. AUX: RingModNoise", what: "808 square-cluster versus KR-55 / ring-mod character", range: "menu {Square6, RingMod3}" }, { n: "VCA type (per output)", loc: "engine/hi_hat_engine.h:53-54; drums/hi_hat.h:147-161", v: "OUT: SwingVCA. AUX: LinearVCA", what: "Saturated, asymmetric, DC-offset VCA versus clean", range: "menu {Swing, Linear}" }, { n: "Resonant BPF flag", loc: "engine/hi_hat_engine.h:53-54; drums/hi_hat.h:213", v: "OUT true (Q = 3+3·tone), AUX false (Q = 1)", what: "Ringing / pitched band versus broad band", range: "toggle, or Q base 0.5–10 and tone→Q 0–10" }, { n: "Two-stage envelope flag + threshold", loc: "engine/hi_hat_engine.h:53-54; drums/hi_hat.h:240-242", v: "OUT false, AUX true, threshold 0.5", what: '"Choked" tail. The envelope cuts off once it falls below 0.5.', range: "toggle, threshold 0–1.5" }, { n: "Square-oscillator ratios", loc: "drums/hi_hat.h:58-61", v: "{1.0, 1.304, 1.466, 1.787, 1.932, 2.536} (×2·f0)", what: "808 metallic cluster spacing", range: 'each 0.5–4, or a "spread" macro' }, { n: "Number of square oscillators and output scale", loc: "drums/hi_hat.h:54-86", v: "6 oscillators. Output 0.33·count − 1", what: "Density of the cluster", range: "2–8 (integer)" }, { n: "Metallic pitch multiplier", loc: "drums/hi_hat.h:206", v: "2·f0", what: "Octave offset of the metallic noise relative to the note", range: "0.5–8" }, { n: "Ring-mod pair frequencies", loc: "drums/hi_hat.h:113-119", v: "(200, 7530), (510, 8075), (730, 10500) Hz", what: "AUX's spectral cluster (sum/difference sidebands)", range: "each 50 Hz–12 kHz" }, { n: "Ring-mod pitch tracking", loc: "drums/hi_hat.h:112", v: "r = f/(0.01 + f) (half-tracking point at 2f0 = 0.01, ≈ 239 Hz engine p", what: "How much NOTE moves AUX (saturating)", range: "knee 0.001–0.1, or a linear-tracking toggle" }, { n: "Ring-mod pair waveforms", loc: "drums/hi_hat.h:136-137", v: "Square (pw 0.5) × saw, band-limited", what: "Harshness and sideband content of each pair", range: "menu per osc {saw, square, triangle} + pw 0.1–0.9" }, { n: "Envelope decay law", loc: "drums/hi_hat.h:196-197", v: "Decrement 0.003·2^(−84·d/12), τ 6.9 ms → 889 ms", what: "Shortest and longest hat", range: "base τ 2–20 ms, span 48–108 st" }, { n: "Cut-decay law (AUX)", loc: "drums/hi_hat.h:198-199", v: "Decrement 0.0025·2^(−36·d/12), τ 8.3 → 67 ms", what: "Length of the choked tail", range: "base τ 2–30 ms, span 0–60 st" }, { n: "Initial envelope level", loc: "drums/hi_hat.h:202", v: "(1.5 + 0.5·(1−d))·(0.3 + 0.7·accent)", what: "Peak level (shorter hats are hotter), accent range, and how long AUX stays above the 0.5 cut threshold", range: "base 0.5–3, decay comp 0–1" }, { n: "Filter cutoff law", loc: "drums/hi_hat.h:209-211, 246", v: "150 Hz·2^(tone·72/12), clamped at 16 kHz. HPF uses the same cutoff.", what: "Tone sweep range. Locking BPF and HPF together gives a narrowing band.", range: "base 50–1000 Hz, span 36–96 st, HPF offset ±24 st" }, { n: "HPF Q", loc: "drums/hi_hat.h:246", v: "0.5", what: "Steepness and resonance of the post-VCA high-pass", range: "0.5–4" }, { n: "Clocked-noise law", loc: "drums/hi_hat.h:220-222, 228", v: "n = h². Clock f0·(16 + 16·(1−n)), clamped 0.5. Amplitude ±0.5", what: "Grain / pitch of the digital noise layer and the crossfade curve", range: "clock ratio 2–64, exponent 1–3" }, { n: "SwingVCA shape", loc: "drums/hi_hat.h:150-152", v: "Positive half ×4, negative half ×0.1, s/(1+", what: "s", range: "), then (s + 0.1)·gain" }, { n: "Signal-chain order", loc: "drums/hi_hat.h:205-247", v: "BPF → noise mix → VCA → HPF", what: "Noise layer added after the BPF (so it is unfiltered except by the HPF). The HPF after the VCA strips the SwingVCA DC.", range: "menu (noise pre/post BPF)" }] },
  "2–4": { name: "Six-op FM (3 patch banks)", group: "Firmware 1.2 bank", exposed: [["note", "f_op = ratio·(55/sr·0.25)·2^((note−9 + 12·(pitchEG+LFO_pitch))/12) (voice.h:181-182, 206); fixed-frequency operators ignore it. Also drives keyboard level scaling and rate scaling."], ["harmonics", "Patch select. HysteresisQuantizer2(32 steps, hysteresis 0.005) on h·1.02 (six_op_engine.cc:76, 110) gives patch 0…31 of the bank. When the trigger is patched, the new patch loads only on the"], ["timbre", "Brightness. Adds (t−0.5)·32 to the level of every *modulator* operator only (is_modulator from the algorithm), scaled by 0.125: ±2 units in the 2^(level) domain, ≈ ±12 dB of modulator output"], ["morph", "Envelope control. Unpatched: scrub position (0…1.5 s into the envelopes, 0…2 s into the LFO). Patched: time scaling. Attack/decay rate × 2^((0.5−m)·8) (×16 faster … ×1/16 slower); release ra"], ["accent", "Velocity. nv = 16·(cbrt(accent) − 0.918) (via lut_cube_root, dx_units.h:147-152); per-operator level += 0.125·nv·velocity_sensitivity(0…7). With LEVEL unpatched, accent = 0.8."], ["trigger", "See above (gate + round-robin + patch latch)."]], hidden: [{ n: "Polyphony / voice allocation", loc: "engine2/six_op_engine.h:42; six_op_engine.cc:128-131", v: "2 voices, round-robin, previous voice released", what: "Tail overlap, patch-switch overlap", range: "1…8 voices (menu); mono/legato option" }, { n: "Patch quantizer", loc: "six_op_engine.cc:76, :110", v: "32 steps, hysteresis 0.005, ×1.02", what: "Patch selection by HARMONICS", range: "Replace with a patch menu plus an optional CV-scan" }, { n: "Scrub span (unpatched)", loc: "fm/voice.h:169; six_op_engine.cc:114", v: "Envelope 1.5 s; LFO 2.0 s × MORPH", what: "How far MORPH scrubs into the envelope/LFO", range: "0.25…10 s" }, { n: "A/D time scaling", loc: "fm/voice.h:165-166", v: "2^((0.5−m)·8) (±4 octaves, center m=0.5)", what: "Attack/decay stretch", range: "span ±0…6 oct, center 0…1" }, { n: "Release time scaling", loc: "fm/voice.h:167-168", v: "2^(−", what: "m−0.3", range: "·8), peak at m=0.3" }, { n: "Brightness depth / target", loc: "fm/voice.h:219-223", v: "±16 level units × 0.125 (±2 → ≈±12 dB), modulators only", what: "TIMBRE effect size; which operators respond", range: "depth 0…±48 units; target menu: modulators / carriers / all / per-op mask" }, { n: "Velocity curve", loc: "fm/dx_units.h:150-151", v: "16·(cbrt(v) − 0.918)", what: "Velocity response", range: "offset 0.8…1.0, scale 8…32" }, { n: "Output drive", loc: "engine2/six_op_engine.cc:172", v: "SoftClip(x·0.25)", what: "Saturation of the sum", range: "gain 0.1…1" }, { n: "Base tuning / pitch-mod scale", loc: "fm/voice.h:72, :181-182", v: "a0 = 55 Hz/sr (×0.25, note−9); pitch EG/LFO 1.0 = 12 st", what: "Global tune; pitch-EG and LFO depth multiplier", range: "pitch-mod scale 0…24 st/unit" }, { n: "Amp-mod exponent", loc: "fm/voice.h:234-236", v: "level·(1 − 2^(6.4·(sens·amp_mod − 1)))", what: "Tremolo depth curve (Dexed-matching)", range: "2…10, or a linear mode (the FAST_OP_LEVEL_MODULATION define, voice.h:42)" }, { n: "DX EG quirks", loc: "fm/envelope.h:167-171, :206-222, :247", v: "ascending-segment reshape φ(2.5−φ)·0.6667, jump threshold 6.7, rate ad", what: 'Vintage EG "feel" (log-ish attacks, snappy plateaus)', range: 'Toggle "DX quirks" on/off; threshold 0…10' }, { n: "Keyboard scaling constants", loc: "fm/dx_units.h:172-186", v: "break point offset +15 st, exp-curve 0.010467 / ×96, depth 0.02677", what: "KS curve shape", range: "Usually leave fixed; expose break offset −24…+24" }, { n: "Rate scaling constant", loc: "fm/dx_units.h:156-157", v: "2^(rs·(note/3 − 7)/32)", what: "Envelope speed vs. pitch", range: "slope 0…2×" }, { n: "Legacy envelope clock", loc: "fm/voice.h:74", v: "44 100 Hz reference", what: 'Global EG speed (a hidden "time scale")', range: "0.25…4×" }, { n: "Feedback scale", loc: "fm/operator.h:98", v: "2^fb/512", what: "Feedback-operator harshness per step", range: "continuous 0…1 instead of 0-7" }, { n: "Fixed-freq / detune steps", loc: "fm/dx_units.h:190-197", v: "fine 1%/step, fixed 0.39864 st/step, detune 0.015 st/step", what: "Ratio granularity, detune spread", range: "detune scale 0…0.1 st/step" }] }
}, Vs = [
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
], Kl = [
  { label: "Pitched", engines: [8, 9, 10, 11, 12, 13, 14, 15] },
  { label: "Perc", engines: [16, 17, 18, 19, 20, 21, 22, 23] },
  { label: "FW 1.2", engines: [0, 1, 2, 3, 4, 5, 6, 7] }
], Ql = Gl;
function Zl(e) {
  var n;
  const t = e >= 2 && e <= 4 ? "2–4" : String(e);
  return ((n = Ql[t]) == null ? void 0 : n.hidden) ?? [];
}
const Yl = { class: "intlist" }, Jl = ["title"], ec = { class: "nm" }, tc = { class: "dv" }, nc = { class: "dv" }, ac = /* @__PURE__ */ ut({
  __name: "InternalsTab",
  setup(e) {
    const t = Ae(nt), n = ie(() => Zl(t.values[V.engine]));
    return (a, s) => (H(), D("div", Yl, [
      s[0] || (s[0] = x("div", { class: "irow head" }, [
        x("span", null, "Constant"),
        x("span", null, "Firmware value"),
        x("span", null, "Range")
      ], -1)),
      (H(!0), D(Q, null, ve(n.value, (o) => (H(), D("div", {
        key: o.n,
        class: "irow",
        title: `${o.what} · ${o.loc}`
      }, [
        x("div", ec, G(o.n), 1),
        x("div", tc, G(o.v), 1),
        x("div", nc, G(o.range), 1)
      ], 8, Jl))), 128))
    ]));
  }
}), sc = { class: "mcard" }, oc = { class: "row" }, ic = ["value", "aria-label"], rc = ["value"], lc = ["aria-pressed"], cc = ["aria-pressed"], uc = ["viewBox"], dc = ["y1", "y2"], fc = ["d"], hc = { class: "row" }, ra = 340, Lt = 64, pc = /* @__PURE__ */ ut({
  __name: "LfoCard",
  props: {
    index: {}
  },
  setup(e) {
    const t = e, n = Ae(nt), a = (l) => Uo(t.index, l), s = ie(() => n.values[a(ue.sync)] > 0.5), o = (l) => n.set(a(l), n.values[a(l)] > 0.5 ? 0 : 1), i = (l) => Ml[l] ?? "", r = ie(() => {
      const l = (C) => n.values[a(C)], d = l(ue.shape), u = l(ue.phase), f = l(ue.amount), m = Math.min(0.98, Math.max(0.02, l(ue.skew))), k = [0.6, -0.4, 0.9, -0.8, 0.1, 0.5, -0.2, -0.7, 0.3], F = [];
      for (let C = 0; C <= 200; C++) {
        const q = C / 200, B = (q * 2 + u) % 1, y = B < m ? 0.5 * B / m : 0.5 + 0.5 * (B - m) / (1 - m);
        let O;
        d === 0 ? O = Math.sin(2 * Math.PI * y) : d === 1 ? O = y < 0.5 ? 4 * y - 1 : 3 - 4 * y : d === 2 ? O = 1 - 2 * y : d === 3 ? O = B < m ? 1 : -1 : O = k[Math.floor((q * 2 + u) * 4) % k.length], F.push(`${C ? "L" : "M"}${(q * ra).toFixed(1)} ${(Lt / 2 - O * f * (Lt / 2 - 5)).toFixed(1)}`);
      }
      return F.join("");
    });
    return (l, d) => (H(), D("div", sc, [
      x("header", null, [
        x("span", null, "LFO " + G(e.index + 1), 1),
        x("span", oc, [
          x("select", {
            value: w(n).values[a(w(ue).shape)],
            "aria-label": `LFO ${e.index + 1} shape`,
            onChange: d[0] || (d[0] = (u) => w(n).set(a(w(ue).shape), Number(u.target.value)))
          }, [
            (H(!0), D(Q, null, ve(w(Pl), (u, f) => (H(), D("option", {
              key: f,
              value: f
            }, G(u), 9, rc))), 128))
          ], 40, ic),
          x("button", {
            class: "pill",
            "aria-pressed": s.value,
            onClick: d[1] || (d[1] = (u) => o(w(ue).sync))
          }, "Sync", 8, lc),
          x("button", {
            class: "pill",
            "aria-pressed": w(n).values[a(w(ue).retrigger)] > 0.5,
            onClick: d[2] || (d[2] = (u) => o(w(ue).retrigger))
          }, "Retrig", 8, cc)
        ])
      ]),
      (H(), D("svg", {
        class: "plot",
        viewBox: `0 0 ${ra} ${Lt}`,
        preserveAspectRatio: "none"
      }, [
        x("line", {
          class: "mid",
          x1: "0",
          x2: ra,
          y1: Lt / 2,
          y2: Lt / 2
        }, null, 8, dc),
        x("path", {
          class: "curve",
          d: r.value
        }, null, 8, fc)
      ], 8, uc)),
      x("div", hc, [
        s.value ? (H(), en(J, {
          key: 0,
          id: a(w(ue).division),
          name: "Rate",
          format: i
        }, null, 8, ["id"])) : (H(), en(J, {
          key: 1,
          id: a(w(ue).rate),
          name: "Rate",
          curve: "log",
          format: w(yl)
        }, null, 8, ["id", "format"])),
        I(J, {
          id: a(w(ue).amount),
          name: "Amount",
          format: w(Be)
        }, null, 8, ["id", "format"]),
        I(J, {
          id: a(w(ue).skew),
          name: "Shape",
          format: w(Be)
        }, null, 8, ["id", "format"]),
        I(J, {
          id: a(w(ue).phase),
          name: "Phase",
          format: w(xl)
        }, null, 8, ["id", "format"]),
        I(J, {
          id: a(w(ue).fadeIn),
          name: "Fade in",
          curve: "pow",
          format: w(Gt)
        }, null, 8, ["id", "format"])
      ])
    ]));
  }
}), mc = { class: "mxwrap" }, gc = { class: "mx" }, vc = ["colspan"], bc = {
  key: 0,
  class: "sub"
}, wc = ["title", "onPointerdown", "onDblclick"], _c = { class: "t" }, yc = { class: "mxfoot" }, xc = /* @__PURE__ */ ut({
  __name: "MatrixTab",
  setup(e) {
    const t = Ae(nt), n = ie(() => {
      const d = [];
      for (const u of bn) {
        const f = d[d.length - 1];
        f && f.name === u.group ? f.span++ : d.push({ name: u.group, span: 1 });
      }
      return d;
    }), a = (d, u) => Math.round(t.values[Mt(d, u)] * 100), s = (d, u, f) => t.set(Mt(d, u), Math.round(Math.max(-1, Math.min(1, f)) * 100) / 100);
    let o = null;
    function i(d, u, f) {
      d.button === 0 && (o = { t: u, s: f, y: d.clientY }, d.currentTarget.setPointerCapture(d.pointerId), d.preventDefault());
    }
    function r(d) {
      if (!o) return;
      const u = o.y - d.clientY;
      o.y = d.clientY, s(o.t, o.s, t.values[Mt(o.t, o.s)] + u * (d.shiftKey ? 1e-3 : 8e-3));
    }
    function l() {
      o = null;
    }
    return (d, u) => (H(), D(Q, null, [
      x("div", mc, [
        x("table", gc, [
          x("thead", null, [
            x("tr", null, [
              u[0] || (u[0] = x("th", null, null, -1)),
              (H(!0), D(Q, null, ve(n.value, (f) => (H(), D("th", {
                key: f.name,
                class: "grp",
                colspan: f.span
              }, G(f.name), 9, vc))), 128))
            ]),
            x("tr", null, [
              u[1] || (u[1] = x("th", null, null, -1)),
              (H(!0), D(Q, null, ve(w(bn), (f) => (H(), D("th", {
                key: f.name
              }, G(f.name), 1))), 128))
            ])
          ]),
          x("tbody", null, [
            (H(!0), D(Q, null, ve(w(Al), (f, m) => (H(), D("tr", {
              key: f.name
            }, [
              x("th", null, [
                Co(G(f.name), 1),
                "unit" in f ? (H(), D("span", bc, G(f.unit), 1)) : An("", !0)
              ]),
              (H(!0), D(Q, null, ve(w(bn), (k, F) => (H(), D("td", {
                key: k.name
              }, [
                x("div", {
                  class: _t(["cell", a(m, F) === 0 ? "zero" : "on"]),
                  title: `${k.name} → ${f.name}`,
                  onPointerdown: (C) => i(C, m, F),
                  onPointermove: r,
                  onPointerup: l,
                  onPointercancel: l,
                  onDblclick: (C) => s(m, F, 0)
                }, [
                  x("span", {
                    class: _t(["f", a(m, F) >= 0 ? "p" : "n"]),
                    style: Fn({ width: `${Math.abs(a(m, F)) / 2}%` })
                  }, null, 6),
                  x("span", _c, G(a(m, F) > 0 ? "+" : "") + G(a(m, F)), 1)
                ], 42, wc)
              ]))), 128))
            ]))), 128))
          ])
        ])
      ]),
      x("div", yc, [
        I(J, {
          id: w(V).modTime,
          name: "Time",
          format: w(vn)
        }, null, 8, ["id", "format"]),
        I(J, {
          id: w(V).modAmount,
          name: "Amount",
          format: w(Be)
        }, null, 8, ["id", "format"])
      ])
    ], 64));
  }
}), Vc = { class: "seg" }, Sc = ["aria-pressed", "onClick"], pn = /* @__PURE__ */ ut({
  __name: "Seg",
  props: {
    id: {},
    options: {}
  },
  setup(e) {
    const t = Ae(nt);
    return (n, a) => (H(), D("span", Vc, [
      (H(!0), D(Q, null, ve(e.options, ([s, o]) => (H(), D("button", {
        key: s,
        "aria-pressed": w(t).values[e.id] === s,
        onClick: (i) => w(t).set(e.id, s)
      }, G(o), 9, Sc))), 128))
    ]));
  }
}), kc = { class: "field" }, Ac = { class: "lbl" }, Mc = { class: "stepper" }, Pc = ["disabled", "aria-label"], Oc = ["disabled", "aria-label"], Ss = /* @__PURE__ */ ut({
  __name: "Stepper",
  props: {
    id: {},
    label: {},
    disabled: { type: Boolean }
  },
  setup(e) {
    const t = Ae(nt);
    return (n, a) => (H(), D("div", kc, [
      x("span", Ac, G(e.label), 1),
      x("span", Mc, [
        x("button", {
          disabled: e.disabled,
          "aria-label": `Decrease ${e.label}`,
          onClick: a[0] || (a[0] = (s) => w(t).set(e.id, w(t).values[e.id] - 1))
        }, "−", 8, Pc),
        x("span", null, G(e.disabled ? 1 : w(t).values[e.id]), 1),
        x("button", {
          disabled: e.disabled,
          "aria-label": `Increase ${e.label}`,
          onClick: a[1] || (a[1] = (s) => w(t).set(e.id, w(t).values[e.id] + 1))
        }, "+", 8, Oc)
      ])
    ]));
  }
}), ks = { amp: 0, env2: 1, env3: 2, lfo1: 3, lfo2: 4, vel: 5, key: 6, rand: 7, bend: 8, press: 9, slide: 10, modw: 11 }, As = { pitch: 0, harmonics: 1, timbre: 2, morph: 3, level: 4, outAux: 5, accent: 6, colour: 7, decay: 8 };
function Se(e, t, n = []) {
  const a = {};
  for (const [s, o] of Object.entries(t)) a[s] = o;
  a[String(Mt(As.accent, ks.vel))] = 1;
  for (const [s, o, i] of n) a[String(Mt(As[s], ks[o]))] = i;
  return { format: "plaits-browser", version: 1, name: e, values: a };
}
const la = (e, t, n, a) => ({
  [Dt(0, se.attack)]: e,
  [Dt(0, se.decay)]: t,
  [Dt(0, se.sustain)]: n,
  [Dt(0, se.release)]: a
}), St = 2, mn = [
  Se("Init", {}),
  Se(
    "Wood Block",
    { [V.engine]: 20, [V.harmonics]: 0.3, [V.timbre]: 0.7, [V.morph]: 0.35, [V.lpgMode]: St },
    [["harmonics", "key", 0.25], ["harmonics", "rand", 0.12], ["timbre", "vel", 0.35], ["timbre", "slide", 0.4], ["morph", "press", 0.45]]
  ),
  Se(
    "Kick",
    { [V.engine]: 21, [V.harmonics]: 0.35, [V.timbre]: 0.4, [V.morph]: 0.45, [V.lpgMode]: St, [V.coarse]: -12 },
    [["harmonics", "vel", 0.3]]
  ),
  Se(
    "Snare",
    { [V.engine]: 22, [V.harmonics]: 0.55, [V.timbre]: 0.5, [V.morph]: 0.4, [V.lpgMode]: St },
    [["harmonics", "slide", 0.45], ["timbre", "rand", 0.2]]
  ),
  Se(
    "Hat",
    { [V.engine]: 23, [V.harmonics]: 0.7, [V.timbre]: 0.65, [V.morph]: 0.2, [V.lpgMode]: St, [V.coarse]: 24 },
    [["morph", "press", 0.6], ["morph", "vel", 0.15], ["timbre", "lfo1", 0.12]]
  ),
  Se(
    "Pluck",
    { [V.engine]: 19, [V.harmonics]: 0.6, [V.timbre]: 0.55, [V.morph]: 0.5, [V.lpgMode]: St },
    [["harmonics", "slide", 0.6]]
  ),
  Se(
    "FM Blip",
    {
      [V.engine]: 10,
      [V.harmonics]: 0.62,
      [V.timbre]: 0.4,
      [V.morph]: 0.3,
      [V.lpgColour]: 0.3,
      [V.lpgDecay]: 0.25,
      ...la(2, 150, 0, 100)
    },
    [["timbre", "env2", 0.7], ["timbre", "vel", 0.25], ["pitch", "env2", 0.5], ["harmonics", "rand", 0.3]]
  ),
  Se(
    "Rain",
    { [V.engine]: 18, [V.harmonics]: 0.5, [V.timbre]: 0.35, [V.morph]: 0.7, [V.lpgColour]: 0.7 },
    [["timbre", "press", 0.7], ["morph", "lfo2", 0.2]]
  ),
  Se(
    "String Pad",
    {
      [V.engine]: 6,
      [V.harmonics]: 0.2,
      [V.timbre]: 0.5,
      [V.morph]: 0.4,
      ...la(400, 800, 0.8, 1200),
      [Uo(0, ue.rate)]: 0.3
    },
    [["morph", "lfo1", 0.2], ["timbre", "press", 0.4]]
  ),
  Se(
    "Talker",
    { [V.engine]: 15, [V.harmonics]: 0.75, ...la(2, 400, 0, 150) },
    [["morph", "rand", 1], ["timbre", "slide", 0.4]]
  ),
  Se(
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
  Se("DX Bell", { [V.engine]: 2, [V.harmonics]: 0.2, [V.timbre]: 0.5, [V.morph]: 0.5, [V.lpgMode]: St })
], Tc = { class: "scroller" }, Cc = { class: "device" }, Ec = { class: "titlebar" }, Rc = { class: "lbl" }, Fc = {
  key: 0,
  selected: ""
}, Hc = ["value", "selected"], Lc = {
  class: "voicedots",
  "aria-hidden": "true"
}, Uc = { class: "editor" }, Ic = { class: "sec" }, Dc = { class: "banks" }, Nc = { class: "bl" }, Bc = ["aria-pressed", "title", "onClick"], zc = ["title"], $c = { class: "row spread" }, qc = { class: "row spread" }, Wc = { class: "sec" }, Xc = { class: "field" }, jc = { class: "field" }, Gc = { class: "row" }, Kc = { class: "field" }, Qc = { class: "row" }, Zc = { class: "row" }, Yc = { class: "field" }, Jc = ["value"], eu = { class: "sec" }, tu = {
  class: "tabs",
  role: "tablist"
}, nu = ["aria-selected", "onClick"], au = { class: "tabbody" }, su = {
  key: 1,
  class: "modgrid"
}, ou = /* @__PURE__ */ ut({
  __name: "PlaitsEditor",
  setup(e) {
    const t = Ae(nt), n = ie(() => t.values[V.engine]), a = ie(() => Vs[n.value]), s = ie(() => t.values[V.voiceMode] === 0), o = ie(() => s.value ? t.values[V.voices] : 1), i = ie(() => `${s.value ? `${t.values[V.voices]}-voice poly` : t.values[V.voiceMode] === 1 ? "Mono" : "Legato"} · ${a.value.short}`), r = ie(() => mn.some((u) => u.name === t.presetName.value)), l = [["matrix", "Matrix"], ["mod", "Mod Sources"], ["int", "Internals"]];
    function d(u) {
      const f = mn[Number(u.target.value)];
      f && t.applyPreset(f);
    }
    return (u, f) => (H(), D("div", Tc, [
      x("div", Cc, [
        x("div", Ec, [
          f[2] || (f[2] = x("span", {
            class: "onoff",
            "aria-hidden": "true"
          }, null, -1)),
          f[3] || (f[3] = x("h1", null, "Plaits", -1)),
          x("span", Rc, G(i.value), 1),
          f[4] || (f[4] = x("span", { class: "sp" }, null, -1)),
          x("select", {
            "aria-label": "Patch",
            onChange: d
          }, [
            r.value ? An("", !0) : (H(), D("option", Fc, G(w(t).presetName.value), 1)),
            (H(!0), D(Q, null, ve(w(mn), (m, k) => (H(), D("option", {
              key: m.name,
              value: k,
              selected: m.name === w(t).presetName.value
            }, G(m.name), 9, Hc))), 128))
          ], 32),
          x("span", Lc, [
            (H(!0), D(Q, null, ve(o.value, (m) => (H(), D("i", {
              key: m,
              class: _t({ on: m <= w(t).activity.value })
            }, null, 2))), 128))
          ]),
          f[5] || (f[5] = x("span", { class: "lbl" }, "MIDI", -1)),
          I(pn, {
            id: w(V).midiMode,
            options: [[0, "MPE"], [1, "Standard"]]
          }, null, 8, ["id"]),
          x("button", {
            class: "pill",
            onClick: f[0] || (f[0] = (m) => w(t).applyPreset(w(mn)[0]))
          }, "Init")
        ]),
        x("div", Uc, [
          x("section", Ic, [
            x("h2", null, [
              f[6] || (f[6] = x("span", null, "Engine", -1)),
              x("span", null, G(n.value) + " / 23", 1)
            ]),
            x("div", Dc, [
              (H(!0), D(Q, null, ve(w(Kl), (m) => (H(), D("div", {
                key: m.label,
                class: "bank"
              }, [
                x("span", Nc, G(m.label), 1),
                (H(!0), D(Q, null, ve(m.engines, (k) => (H(), D("button", {
                  key: k,
                  class: "eb",
                  "aria-pressed": k === n.value,
                  title: `${k} · ${w(Vs)[k].short}`,
                  onClick: (F) => w(t).set(w(V).engine, k)
                }, G(k), 9, Bc))), 128))
              ]))), 128))
            ]),
            x("div", {
              class: "engname",
              title: a.value.description
            }, [
              x("b", null, G(a.value.short), 1)
            ], 8, zc),
            x("div", $c, [
              I(J, {
                id: w(V).harmonics,
                name: "Harmonics",
                sub: a.value.harmonics,
                size: "big",
                format: w(Be),
                target: 1
              }, null, 8, ["id", "sub", "format"]),
              I(J, {
                id: w(V).timbre,
                name: "Timbre",
                sub: a.value.timbre,
                size: "big",
                format: w(Be),
                target: 2
              }, null, 8, ["id", "sub", "format"]),
              I(J, {
                id: w(V).morph,
                name: "Morph",
                sub: a.value.morph,
                size: "big",
                format: w(Be),
                target: 3
              }, null, 8, ["id", "sub", "format"])
            ]),
            x("div", qc, [
              I(J, {
                id: w(V).coarse,
                name: "Coarse",
                format: w(bl),
                target: 0,
                "ring-scale": 0.5
              }, null, 8, ["id", "format"]),
              I(J, {
                id: w(V).fine,
                name: "Fine",
                format: w(wl)
              }, null, 8, ["id", "format"]),
              I(J, {
                id: w(V).outAux,
                name: "Out ⇄ Aux",
                format: w(Vl),
                target: 5,
                "ring-scale": 0.5
              }, null, 8, ["id", "format"]),
              I(J, {
                id: w(V).level,
                name: "Level",
                format: w(_l),
                target: 4
              }, null, 8, ["id", "format"])
            ])
          ]),
          x("section", Wc, [
            f[11] || (f[11] = x("h2", null, "Voice", -1)),
            x("div", Xc, [
              f[7] || (f[7] = x("span", { class: "lbl" }, "Note behaviour", -1)),
              I(pn, {
                id: w(V).noteMode,
                options: [[0, "Strike"], [1, "Drone"]]
              }, null, 8, ["id"])
            ]),
            x("div", jc, [
              f[8] || (f[8] = x("span", { class: "lbl" }, "Low-pass gate", -1)),
              I(pn, {
                id: w(V).lpgMode,
                options: [[0, "Vactrol"], [1, "Clean VCA"], [2, "Off"]]
              }, null, 8, ["id"])
            ]),
            x("div", Gc, [
              I(J, {
                id: w(V).lpgColour,
                name: "Colour",
                sub: "VCF → VCA",
                format: w(Be),
                target: 7
              }, null, 8, ["id", "format"]),
              I(J, {
                id: w(V).lpgDecay,
                name: "Decay",
                sub: "LPG tail",
                format: w(Be),
                target: 8
              }, null, 8, ["id", "format"]),
              I(J, {
                id: w(V).accent,
                name: "Accent",
                sub: "base",
                format: w(Be),
                target: 6
              }, null, 8, ["id", "format"])
            ]),
            x("div", Kc, [
              f[9] || (f[9] = x("span", { class: "lbl" }, "Voicing", -1)),
              I(pn, {
                id: w(V).voiceMode,
                options: [[0, "Poly"], [1, "Mono"], [2, "Legato"]]
              }, null, 8, ["id"])
            ]),
            x("div", Qc, [
              I(Ss, {
                id: w(V).voices,
                label: "Voices",
                disabled: !s.value
              }, null, 8, ["id", "disabled"]),
              I(J, {
                id: w(V).glide,
                name: "Glide",
                curve: "pow",
                format: w(Gt)
              }, null, 8, ["id", "format"])
            ]),
            x("div", Zc, [
              I(Ss, {
                id: w(V).bendRange,
                label: "Bend range"
              }, null, 8, ["id"]),
              x("div", Yc, [
                f[10] || (f[10] = x("span", { class: "lbl" }, "Tempo", -1)),
                x("input", {
                  class: "num",
                  type: "number",
                  min: "20",
                  max: "300",
                  step: "1",
                  value: w(t).values[w(V).tempo],
                  "aria-label": "Tempo",
                  onChange: f[1] || (f[1] = (m) => w(t).set(w(V).tempo, Number(m.target.value)))
                }, null, 40, Jc)
              ])
            ])
          ]),
          x("section", eu, [
            x("div", tu, [
              (H(), D(Q, null, ve(l, ([m, k]) => x("button", {
                key: m,
                role: "tab",
                "aria-selected": w(t).tab.value === m,
                onClick: (F) => w(t).tab.value = m
              }, G(k), 9, nu)), 64))
            ]),
            x("div", au, [
              w(t).tab.value === "matrix" ? (H(), en(xc, { key: 0 })) : w(t).tab.value === "mod" ? (H(), D("div", su, [
                (H(), D(Q, null, ve(["Amp", "Env 2", "Env 3"], (m, k) => I(jl, {
                  key: m,
                  index: k,
                  name: m
                }, null, 8, ["index", "name"])), 64)),
                (H(), D(Q, null, ve([0, 1], (m) => I(pc, {
                  key: m,
                  index: m
                }, null, 8, ["index"])), 64))
              ])) : (H(), en(ac, { key: 2 }))
            ])
          ])
        ])
      ])
    ]));
  }
});
class Ms extends HTMLElement {
  constructor() {
    super();
    $n(this, "app");
    $n(this, "store", Ol({
      parameters: (n) => this.dispatchEvent(new CustomEvent("parameters-change", {
        detail: { changes: n },
        bubbles: !0,
        composed: !0
      })),
      preset: (n) => this.dispatchEvent(new CustomEvent("preset-change", {
        detail: { state: n, values: this.store.getParameterValues() },
        bubbles: !0,
        composed: !0
      }))
    }));
    this.attachShadow({ mode: "open" });
  }
  connectedCallback() {
    if (this.app) return;
    const n = document.createElement("style");
    n.textContent = gl;
    const a = document.createElement("div");
    this.shadowRoot.replaceChildren(n, a);
    const s = this.store;
    this.app = hl({ render: () => Nr(ou) }), this.app.provide(nt, s), this.app.mount(a);
  }
  disconnectedCallback() {
    queueMicrotask(() => {
      var n;
      this.isConnected || ((n = this.app) == null || n.unmount(), this.app = void 0);
    });
  }
  getState() {
    return this.store.getState();
  }
  getParameterValues() {
    return this.store.getParameterValues();
  }
  /** Silent hydration. Accepts a PlaitsState, a value map, or JSON text. Throws on bad input without mutating. */
  loadState(n) {
    this.store.loadState(n);
  }
  /** Silent value updates; unknown ids and non-finite values are ignored. */
  setParameters(n) {
    this.store.setParameters(n);
  }
  /** Number of sounding voices, shown in the title bar. */
  set voiceActivity(n) {
    this.store.activity.value = n;
  }
  get voiceActivity() {
    return this.store.activity.value;
  }
}
function lu() {
  const e = customElements.get("plaits-editor");
  return e || (customElements.define("plaits-editor", Ms), Ms);
}
export {
  Ms as PlaitsEditorElement,
  lu as registerPlaitsEditor
};
