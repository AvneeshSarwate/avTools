var is = Object.defineProperty;
var ss = (e, a, t) => a in e ? is(e, a, { enumerable: !0, configurable: !0, writable: !0, value: t }) : e[a] = t;
var el = (e, a, t) => ss(e, typeof a != "symbol" ? a + "" : a, t);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Ol(e) {
  const a = /* @__PURE__ */ Object.create(null);
  for (const t of e.split(",")) a[t] = 1;
  return (t) => t in a;
}
const ae = {}, ya = [], ze = () => {
}, Kn = () => !1, Nt = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Ht = (e) => e.startsWith("onUpdate:"), fe = Object.assign, Dl = (e, a) => {
  const t = e.indexOf(a);
  t > -1 && e.splice(t, 1);
}, us = Object.prototype.hasOwnProperty, G = (e, a) => us.call(e, a), N = Array.isArray, oa = (e) => Ta(e) === "[object Map]", kt = (e) => Ta(e) === "[object Set]", an = (e) => Ta(e) === "[object Date]", W = (e) => typeof e == "function", ue = (e) => typeof e == "string", qe = (e) => typeof e == "symbol", X = (e) => e !== null && typeof e == "object", jn = (e) => (X(e) || W(e)) && W(e.then) && W(e.catch), Wn = Object.prototype.toString, Ta = (e) => Wn.call(e), rs = (e) => Ta(e).slice(8, -1), Un = (e) => Ta(e) === "[object Object]", Tl = (e) => ue(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Ga = /* @__PURE__ */ Ol(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), os = 1e4, Kt = (e) => {
  let a = /* @__PURE__ */ Object.create(null), t = 0;
  return ((l) => {
    const n = a[l];
    return n !== void 0 ? n : (++t > os && (a = /* @__PURE__ */ Object.create(null), t = 1), a[l] = e(l));
  });
}, fs = /-\w/g, Le = /* @__PURE__ */ Kt((e) => e.replace(fs, (a) => a.slice(1).toUpperCase())), ds = /\B([A-Z])/g, ca = /* @__PURE__ */ Kt(
  (e) => e.replace(ds, "-$1").toLowerCase()
), Gn = /* @__PURE__ */ Kt((e) => e.charAt(0).toUpperCase() + e.slice(1)), al = /* @__PURE__ */ Kt((e) => e ? `on${Gn(e)}` : ""), Ge = (e, a) => !Object.is(e, a), wt = (e, ...a) => {
  for (let t = 0; t < e.length; t++)
    e[t](...a);
}, zn = (e, a, t, l = !1) => {
  Object.defineProperty(e, a, {
    configurable: !0,
    enumerable: !1,
    writable: l,
    value: t
  });
}, Ll = (e) => {
  const a = parseFloat(e);
  return isNaN(a) ? e : a;
};
let tn;
const jt = () => tn || (tn = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Wt(e) {
  if (N(e)) {
    const a = {};
    for (let t = 0; t < e.length; t++) {
      const l = e[t], n = ue(l) ? ps(l) : Wt(l);
      if (n)
        for (const i in n)
          a[i] = n[i];
    }
    return a;
  } else if (ue(e) || X(e))
    return e;
}
const cs = /;(?![^(]*\))/g, ms = /:([^]+)/, Vs = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function ps(e) {
  const a = {};
  return e.replace(Vs, (t) => t.startsWith("/*") ? "" : t).split(cs).forEach((t) => {
    if (t) {
      const l = t.split(ms);
      l.length > 1 && (a[l[0].trim()] = l[1].trim());
    }
  }), a;
}
function Ca(e) {
  let a = "";
  if (ue(e))
    a = e;
  else if (N(e))
    for (let t = 0; t < e.length; t++) {
      const l = Ca(e[t]);
      l && (a += l + " ");
    }
  else if (X(e))
    for (const t in e)
      e[t] && (a += t + " ");
  return a.trim();
}
const gs = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", hs = /* @__PURE__ */ Ol(gs);
function qn(e) {
  return !!e || e === "";
}
function xs(e, a, t) {
  if (e.length !== a.length) return !1;
  let l = !0;
  for (let n = 0; l && n < e.length; n++)
    l = Ut(e[n], a[n], t);
  return l;
}
function ln(e, a, t) {
  if (e.size !== a.size) return !1;
  const l = Array.from(a), n = new Uint8Array(l.length);
  for (const i of e) {
    let s = -1;
    for (let u = 0; u < l.length; u++)
      if (!n[u] && Ut(i, l[u], t)) {
        s = u;
        break;
      }
    if (s < 0) return !1;
    n[s] = 1;
  }
  return !0;
}
function vs(e, a, t) {
  let l = oa(e), n = oa(a);
  if (l || n || (l = kt(e), n = kt(a), l || n))
    return l && n ? ln(e, a, t) : !1;
  const i = Object.keys(e).length, s = Object.keys(a).length;
  if (i !== s)
    return !1;
  for (const u in e) {
    const r = G(e, u), c = G(a, u);
    if (r && !c || !r && c || !Ut(e[u], a[u], t))
      return !1;
  }
  return sn(e) === sn(a);
}
function nn(e, a, t, l) {
  t || (t = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [n, i] = t;
  if (n.has(e) || i.has(a))
    return n.get(e) === a && i.get(a) === e;
  n.set(e, a), i.set(a, e);
  const s = l(e, a, t);
  return n.delete(e), i.delete(a), s;
}
function Ut(e, a, t) {
  if (e === a) return !0;
  let l = an(e), n = an(a);
  return l || n ? l && n ? e.getTime() === a.getTime() : !1 : (l = qe(e), n = qe(a), l || n ? e === a : (l = N(e), n = N(a), l || n ? l && n ? nn(e, a, t, xs) : !1 : (l = X(e), n = X(a), l || n ? !l || !n ? !1 : nn(e, a, t, vs) : String(e) === String(a))));
}
function sn(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Ta(e) : String(e);
}
const Jn = (e) => !!(e && e.__v_isRef === !0), J = (e) => ue(e) ? e : e == null ? "" : N(e) || X(e) && (e.toString === Wn || !W(e.toString)) ? Jn(e) ? J(e.value) : JSON.stringify(e, Xn, 2) : String(e), Xn = (e, a) => Jn(a) ? Xn(e, a.value) : oa(a) ? {
  [`Map(${a.size})`]: [...a.entries()].reduce(
    (t, [l, n], i) => (t[tl(l, i) + " =>"] = n, t),
    {}
  )
} : kt(a) ? {
  [`Set(${a.size})`]: [...a.values()].map((t) => tl(t))
} : qe(a) ? tl(a) : X(a) && !N(a) && !Un(a) ? String(a) : a, tl = (e, a = "") => {
  var t;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    qe(e) ? `Symbol(${(t = e.description) != null ? t : a})` : e
  );
};
/**
* @vue/reactivity v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Ve;
class bs {
  // TODO isolatedDeclarations "__v_skip"
  constructor(a = !1) {
    this.detached = a, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !a && Ve && (Ve.active ? (this.parent = Ve, this.index = (Ve.scopes || (Ve.scopes = [])).push(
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
      const t = Ve;
      try {
        return Ve = this, a();
      } finally {
        Ve = t;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Ve, Ve = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Ve === this)
        Ve = this.prevScope;
      else {
        let a = Ve;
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
function ys() {
  return Ve;
}
let le;
const ll = /* @__PURE__ */ new WeakSet();
class Yn {
  constructor(a) {
    this.fn = a, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Ve && (Ve.active ? Ve.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, ll.has(this) && (ll.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Zn(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, un(this), ei(this);
    const a = le, t = Re;
    le = this, Re = !0;
    try {
      return this.fn();
    } finally {
      ai(this), le = a, Re = t, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let a = this.deps; a; a = a.nextDep)
        Il(a);
      this.deps = this.depsTail = void 0, un(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? ll.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    bl(this) && this.run();
  }
  get dirty() {
    return bl(this);
  }
}
let Qn = 0, za, qa;
function Zn(e, a = !1) {
  if (e.flags |= 8, a) {
    e.next = qa, qa = e;
    return;
  }
  e.next = za, za = e;
}
function Rl() {
  Qn++;
}
function $l() {
  if (--Qn > 0)
    return;
  if (qa) {
    let a = qa;
    for (qa = void 0; a; ) {
      const t = a.next;
      a.next = void 0, a.flags &= -9, a = t;
    }
  }
  let e;
  for (; za; ) {
    let a = za;
    for (za = void 0; a; ) {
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
function ei(e) {
  for (let a = e.deps; a; a = a.nextDep)
    a.version = -1, a.prevActiveLink = a.dep.activeLink, a.dep.activeLink = a;
}
function ai(e) {
  let a, t = e.depsTail, l = t;
  for (; l; ) {
    const n = l.prevDep;
    l.version === -1 ? (l === t && (t = n), Il(l), _s(l)) : a = l, l.dep.activeLink = l.prevActiveLink, l.prevActiveLink = void 0, l = n;
  }
  e.deps = a, e.depsTail = t;
}
function bl(e) {
  for (let a = e.deps; a; a = a.nextDep)
    if (a.dep.version !== a.version || a.dep.computed && (ti(a.dep.computed) || a.dep.version !== a.version))
      return !0;
  return !!e._dirty;
}
function ti(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === tt) || (e.globalVersion = tt, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !bl(e))))
    return;
  e.flags |= 2;
  const a = e.dep, t = le, l = Re;
  le = e, Re = !0;
  try {
    ei(e);
    const n = e.fn(e._value);
    (a.version === 0 || Ge(n, e._value)) && (e.flags |= 128, e._value = n, a.version++);
  } catch (n) {
    throw a.version++, n;
  } finally {
    le = t, Re = l, ai(e), e.flags &= -3;
  }
}
function Il(e, a = !1) {
  const { dep: t, prevSub: l, nextSub: n } = e;
  if (l && (l.nextSub = n, e.prevSub = void 0), n && (n.prevSub = l, e.nextSub = void 0), t.subs === e && (t.subs = l, !l && t.computed)) {
    t.computed.flags &= -5;
    for (let i = t.computed.deps; i; i = i.nextDep)
      Il(i, !0);
  }
  !a && !--t.sc && t.map && t.map.delete(t.key);
}
function _s(e) {
  const { prevDep: a, nextDep: t } = e;
  a && (a.nextDep = t, e.prevDep = void 0), t && (t.prevDep = a, e.nextDep = void 0);
}
let Re = !0;
const li = [];
function Je() {
  li.push(Re), Re = !1;
}
function Xe() {
  const e = li.pop();
  Re = e === void 0 ? !0 : e;
}
function un(e) {
  const { cleanup: a } = e;
  if (e.cleanup = void 0, a) {
    const t = le;
    le = void 0;
    try {
      a();
    } finally {
      le = t;
    }
  }
}
let tt = 0;
class Ss {
  constructor(a, t) {
    this.sub = a, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Bl {
  // TODO isolatedDeclarations "__v_skip"
  constructor(a) {
    this.computed = a, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(a) {
    if (!le || !Re || le === this.computed)
      return;
    let t = this.activeLink;
    if (t === void 0 || t.sub !== le)
      t = this.activeLink = new Ss(le, this), le.deps ? (t.prevDep = le.depsTail, le.depsTail.nextDep = t, le.depsTail = t) : le.deps = le.depsTail = t, ni(t);
    else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
      const l = t.nextDep;
      l.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = l), t.prevDep = le.depsTail, t.nextDep = void 0, le.depsTail.nextDep = t, le.depsTail = t, le.deps === t && (le.deps = l);
    }
    return t;
  }
  trigger(a) {
    this.version++, tt++, this.notify(a);
  }
  notify(a) {
    Rl();
    try {
      for (let t = this.subs; t; t = t.prevSub)
        t.sub.notify() && t.sub.dep.notify();
    } finally {
      $l();
    }
  }
}
function ni(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const a = e.dep.computed;
    if (a && !e.dep.subs) {
      a.flags |= 20;
      for (let l = a.deps; l; l = l.nextDep)
        ni(l);
    }
    const t = e.dep.subs;
    t !== e && (e.prevSub = t, t && (t.nextSub = e)), e.dep.subs = e;
  }
}
const yl = /* @__PURE__ */ new WeakMap(), Sa = /* @__PURE__ */ Symbol(
  ""
), _l = /* @__PURE__ */ Symbol(
  ""
), lt = /* @__PURE__ */ Symbol(
  ""
);
function ge(e, a, t) {
  if (Re && le) {
    let l = yl.get(e);
    l || yl.set(e, l = /* @__PURE__ */ new Map());
    let n = l.get(t);
    n || (l.set(t, n = new Bl()), n.map = l, n.key = t), n.track();
  }
}
function ta(e, a, t, l, n, i) {
  const s = yl.get(e);
  if (!s) {
    tt++;
    return;
  }
  const u = (r) => {
    r && r.trigger();
  };
  if (Rl(), a === "clear")
    s.forEach(u);
  else {
    const r = N(e), c = r && Tl(t);
    if (r && t === "length") {
      const f = Number(l);
      s.forEach((V, m) => {
        (m === "length" || m === lt || !qe(m) && m >= f) && u(V);
      });
    } else
      switch ((t !== void 0 || s.has(void 0)) && u(s.get(t)), c && u(s.get(lt)), a) {
        case "add":
          r ? c && u(s.get("length")) : (u(s.get(Sa)), oa(e) && u(s.get(_l)));
          break;
        case "delete":
          r || (u(s.get(Sa)), oa(e) && u(s.get(_l)));
          break;
        case "set":
          oa(e) && u(s.get(Sa));
          break;
      }
  }
  $l();
}
function Ma(e) {
  const a = /* @__PURE__ */ q(e);
  return a === e || (ge(a, "iterate", lt), /* @__PURE__ */ Pe(e)) ? a : /* @__PURE__ */ Ye(e) ? /* @__PURE__ */ fa(e) ? a.map((t) => da(Ee(t))) : a.map(da) : a.map(Ee);
}
function Gt(e) {
  return ge(e = /* @__PURE__ */ q(e), "iterate", lt), e;
}
function Ke(e, a) {
  return /* @__PURE__ */ Ye(e) ? da(/* @__PURE__ */ fa(e) ? Ee(a) : a) : Ee(a);
}
const ws = {
  __proto__: null,
  [Symbol.iterator]() {
    return nl(this, Symbol.iterator, (e) => Ke(this, e));
  },
  concat(...e) {
    return Ma(this).concat(
      ...e.map((a) => N(a) ? Ma(a) : a)
    );
  },
  entries() {
    return nl(this, "entries", (e) => (e[1] = Ke(this, e[1]), e));
  },
  every(e, a) {
    return Ze(this, "every", e, a, void 0, arguments);
  },
  filter(e, a) {
    return Ze(
      this,
      "filter",
      e,
      a,
      (t) => t.map((l) => Ke(this, l)),
      arguments
    );
  },
  find(e, a) {
    return Ze(
      this,
      "find",
      e,
      a,
      (t) => Ke(this, t),
      arguments
    );
  },
  findIndex(e, a) {
    return Ze(this, "findIndex", e, a, void 0, arguments);
  },
  findLast(e, a) {
    return Ze(
      this,
      "findLast",
      e,
      a,
      (t) => Ke(this, t),
      arguments
    );
  },
  findLastIndex(e, a) {
    return Ze(this, "findLastIndex", e, a, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, a) {
    return Ze(this, "forEach", e, a, void 0, arguments);
  },
  includes(...e) {
    return il(this, "includes", e);
  },
  indexOf(...e) {
    return il(this, "indexOf", e);
  },
  join(e) {
    return Ma(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return il(this, "lastIndexOf", e);
  },
  map(e, a) {
    return Ze(this, "map", e, a, void 0, arguments);
  },
  pop() {
    return Ia(this, "pop");
  },
  push(...e) {
    return Ia(this, "push", e);
  },
  reduce(e, ...a) {
    return on(this, "reduce", e, a);
  },
  reduceRight(e, ...a) {
    return on(this, "reduceRight", e, a);
  },
  shift() {
    return Ia(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, a) {
    return Ze(this, "some", e, a, void 0, arguments);
  },
  splice(...e) {
    return Ia(this, "splice", e);
  },
  toReversed() {
    return Ma(this).toReversed();
  },
  toSorted(e) {
    return Ma(this).toSorted(e);
  },
  toSpliced(...e) {
    return Ma(this).toSpliced(...e);
  },
  unshift(...e) {
    return Ia(this, "unshift", e);
  },
  values() {
    return nl(this, "values", (e) => Ke(this, e));
  }
};
function nl(e, a, t) {
  const l = Gt(e), n = l[a], i = n.call(l);
  if (l !== e && !/* @__PURE__ */ Pe(e)) {
    if (i[Symbol.toStringTag] === "Array Iterator") {
      const s = Object.create(Object.getPrototypeOf(i));
      return s.next = () => rn(i.next(), t), n !== ii[a] && Object.defineProperties(s, {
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
    i._next = i.next, i.next = () => rn(i._next(), t);
  }
  return i;
}
function rn(e, a) {
  return e.done || (e.value = a(e.value)), e;
}
const ii = Array.prototype;
function Ze(e, a, t, l, n, i) {
  const s = Gt(e), u = s !== e && !/* @__PURE__ */ Pe(e), r = s[a];
  if (r !== ii[a]) {
    const V = r.apply(e, i);
    return u ? Ee(V) : V;
  }
  let c = t;
  s !== e && (u ? c = function(V, m) {
    return t.call(this, Ke(e, V), m, e);
  } : t.length > 2 && (c = function(V, m) {
    return t.call(this, V, m, e);
  }));
  const f = r.call(s, c, l);
  return u && n ? n(f) : f;
}
function on(e, a, t, l) {
  const n = Gt(e), i = n !== e && !/* @__PURE__ */ Pe(e);
  let s = t, u = !1;
  n !== e && (i ? (u = l.length === 0, s = function(c, f, V) {
    return u && (u = !1, c = Ke(e, c)), t.call(this, c, Ke(e, f), V, e);
  }) : t.length > 3 && (s = function(c, f, V) {
    return t.call(this, c, f, V, e);
  }));
  const r = n[a](s, ...l);
  return u ? Ke(e, r) : r;
}
function il(e, a, t) {
  const l = /* @__PURE__ */ q(e);
  ge(l, "iterate", lt);
  const n = l[a](...t);
  return (n === -1 || n === !1) && /* @__PURE__ */ Kl(t[0]) ? (t[0] = /* @__PURE__ */ q(t[0]), l[a](...t)) : n;
}
function Ia(e, a, t = []) {
  Je(), Rl();
  const l = (/* @__PURE__ */ q(e))[a].apply(e, t);
  return $l(), Xe(), l;
}
const Cs = /* @__PURE__ */ Ol("__proto__,__v_isRef,__isVue"), si = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(qe)
);
function As(e) {
  qe(e) || (e = String(e));
  const a = /* @__PURE__ */ q(this);
  return ge(a, "has", e), a.hasOwnProperty(e);
}
class ui {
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
      return l === (n ? i ? Rs : di : i ? fi : oi).get(a) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(a) === Object.getPrototypeOf(l) ? a : void 0;
    const s = N(a);
    if (!n) {
      let r;
      if (s && (r = ws[t]))
        return r;
      if (t === "hasOwnProperty")
        return As;
    }
    const u = Reflect.get(
      a,
      t,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ he(a) ? a : l
    );
    if ((qe(t) ? si.has(t) : Cs(t)) || (n || ge(a, "get", t), i))
      return u;
    if (/* @__PURE__ */ he(u)) {
      const r = s && Tl(t) ? u : u.value;
      return n && X(r) ? /* @__PURE__ */ wl(r) : r;
    }
    return X(u) ? n ? /* @__PURE__ */ wl(u) : /* @__PURE__ */ zt(u) : u;
  }
}
class ri extends ui {
  constructor(a = !1) {
    super(!1, a);
  }
  set(a, t, l, n) {
    let i = a[t];
    const s = N(a) && Tl(t);
    if (!this._isShallow) {
      const c = /* @__PURE__ */ Ye(i);
      if (!/* @__PURE__ */ Pe(l) && !/* @__PURE__ */ Ye(l) && (i = /* @__PURE__ */ q(i), l = /* @__PURE__ */ q(l)), !s && /* @__PURE__ */ he(i) && !/* @__PURE__ */ he(l))
        return c || (i.value = l), !0;
    }
    const u = s ? Number(t) < a.length : G(a, t), r = Reflect.set(
      a,
      t,
      l,
      /* @__PURE__ */ he(a) ? a : n
    );
    return a === /* @__PURE__ */ q(n) && r && (u ? Ge(l, i) && ta(a, "set", t, l) : ta(a, "add", t, l)), r;
  }
  deleteProperty(a, t) {
    const l = G(a, t);
    a[t];
    const n = Reflect.deleteProperty(a, t);
    return n && l && ta(a, "delete", t, void 0), n;
  }
  has(a, t) {
    const l = Reflect.has(a, t);
    return (!qe(t) || !si.has(t)) && ge(a, "has", t), l;
  }
  ownKeys(a) {
    return ge(
      a,
      "iterate",
      N(a) ? "length" : Sa
    ), Reflect.ownKeys(a);
  }
}
class Ms extends ui {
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
const Ps = /* @__PURE__ */ new ri(), ks = /* @__PURE__ */ new Ms(), Es = /* @__PURE__ */ new ri(!0);
const Sl = (e) => e, gt = (e) => Reflect.getPrototypeOf(e);
function Fs(e, a, t) {
  return function(...l) {
    const n = this.__v_raw, i = /* @__PURE__ */ q(n), s = oa(i), u = e === "entries" || e === Symbol.iterator && s, r = e === "keys" && s, c = n[e](...l), f = t ? Sl : a ? da : Ee;
    return !a && ge(
      i,
      "iterate",
      r ? _l : Sa
    ), fe(
      // inheriting all iterator properties
      Object.create(c),
      {
        // iterator protocol
        next() {
          const { value: V, done: m } = c.next();
          return m ? { value: V, done: m } : {
            value: u ? [f(V[0]), f(V[1])] : f(V),
            done: m
          };
        }
      }
    );
  };
}
function ht(e) {
  return function(...a) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Os(e, a) {
  const t = {
    get(n) {
      const i = this.__v_raw, s = /* @__PURE__ */ q(i), u = /* @__PURE__ */ q(n);
      e || (Ge(n, u) && ge(s, "get", n), ge(s, "get", u));
      const { has: r } = gt(s), c = a ? Sl : e ? da : Ee;
      if (r.call(s, n))
        return c(i.get(n));
      if (r.call(s, u))
        return c(i.get(u));
      i !== s && i.get(n);
    },
    get size() {
      const n = this.__v_raw;
      return !e && ge(/* @__PURE__ */ q(n), "iterate", Sa), n.size;
    },
    has(n) {
      const i = this.__v_raw, s = /* @__PURE__ */ q(i), u = /* @__PURE__ */ q(n);
      return e || (Ge(n, u) && ge(s, "has", n), ge(s, "has", u)), n === u ? i.has(n) : i.has(n) || i.has(u);
    },
    forEach(n, i) {
      const s = this, u = s.__v_raw, r = /* @__PURE__ */ q(u), c = a ? Sl : e ? da : Ee;
      return !e && ge(r, "iterate", Sa), u.forEach((f, V) => n.call(i, c(f), c(V), s));
    }
  };
  return fe(
    t,
    e ? {
      add: ht("add"),
      set: ht("set"),
      delete: ht("delete"),
      clear: ht("clear")
    } : {
      add(n) {
        const i = /* @__PURE__ */ q(this), s = gt(i), u = /* @__PURE__ */ q(n), r = !a && !/* @__PURE__ */ Pe(n) && !/* @__PURE__ */ Ye(n) ? u : n;
        return s.has.call(i, r) || Ge(n, r) && s.has.call(i, n) || Ge(u, r) && s.has.call(i, u) || (i.add(r), ta(i, "add", r, r)), this;
      },
      set(n, i) {
        !a && !/* @__PURE__ */ Pe(i) && !/* @__PURE__ */ Ye(i) && (i = /* @__PURE__ */ q(i));
        const s = /* @__PURE__ */ q(this), { has: u, get: r } = gt(s);
        let c = u.call(s, n);
        c || (n = /* @__PURE__ */ q(n), c = u.call(s, n));
        const f = r.call(s, n);
        return s.set(n, i), c ? Ge(i, f) && ta(s, "set", n, i) : ta(s, "add", n, i), this;
      },
      delete(n) {
        const i = /* @__PURE__ */ q(this), { has: s, get: u } = gt(i);
        let r = s.call(i, n);
        r || (n = /* @__PURE__ */ q(n), r = s.call(i, n)), u && u.call(i, n);
        const c = i.delete(n);
        return r && ta(i, "delete", n, void 0), c;
      },
      clear() {
        const n = /* @__PURE__ */ q(this), i = n.size !== 0, s = n.clear();
        return i && ta(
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
    t[n] = Fs(n, e, a);
  }), t;
}
function Nl(e, a) {
  const t = Os(e, a);
  return (l, n, i) => n === "__v_isReactive" ? !e : n === "__v_isReadonly" ? e : n === "__v_isShallow" ? a : n === "__v_raw" ? l : Reflect.get(
    G(t, n) && n in l ? t : l,
    n,
    i
  );
}
const Ds = {
  get: /* @__PURE__ */ Nl(!1, !1)
}, Ts = {
  get: /* @__PURE__ */ Nl(!1, !0)
}, Ls = {
  get: /* @__PURE__ */ Nl(!0, !1)
};
const oi = /* @__PURE__ */ new WeakMap(), fi = /* @__PURE__ */ new WeakMap(), di = /* @__PURE__ */ new WeakMap(), Rs = /* @__PURE__ */ new WeakMap();
function $s(e) {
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
function zt(e) {
  return /* @__PURE__ */ Ye(e) ? e : Hl(
    e,
    !1,
    Ps,
    Ds,
    oi
  );
}
// @__NO_SIDE_EFFECTS__
function Is(e) {
  return Hl(
    e,
    !1,
    Es,
    Ts,
    fi
  );
}
// @__NO_SIDE_EFFECTS__
function wl(e) {
  return Hl(
    e,
    !0,
    ks,
    Ls,
    di
  );
}
function Hl(e, a, t, l, n) {
  if (!X(e) || e.__v_raw && !(a && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const i = n.get(e);
  if (i)
    return i;
  const s = $s(rs(e));
  if (s === 0)
    return e;
  const u = new Proxy(
    e,
    s === 2 ? l : t
  );
  return n.set(e, u), u;
}
// @__NO_SIDE_EFFECTS__
function fa(e) {
  return /* @__PURE__ */ Ye(e) ? /* @__PURE__ */ fa(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Ye(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Pe(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Kl(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function q(e) {
  const a = e && e.__v_raw;
  return a ? /* @__PURE__ */ q(a) : e;
}
function Bs(e) {
  return !G(e, "__v_skip") && Object.isExtensible(e) && zn(e, "__v_skip", !0), e;
}
const Ee = (e) => X(e) ? /* @__PURE__ */ zt(e) : e, da = (e) => X(e) ? /* @__PURE__ */ wl(e) : e;
// @__NO_SIDE_EFFECTS__
function he(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Ae(e) {
  return Ns(e, !1);
}
function Ns(e, a) {
  return /* @__PURE__ */ he(e) ? e : new Hs(e, a);
}
class Hs {
  constructor(a, t) {
    this.dep = new Bl(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? a : /* @__PURE__ */ q(a), this._value = t ? a : Ee(a), this.__v_isShallow = t;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(a) {
    const t = this._rawValue, l = this.__v_isShallow || /* @__PURE__ */ Pe(a) || /* @__PURE__ */ Ye(a);
    a = l ? a : /* @__PURE__ */ q(a), Ge(a, t) && (this._rawValue = a, this._value = l ? a : Ee(a), this.dep.trigger());
  }
}
function h(e) {
  return /* @__PURE__ */ he(e) ? e.value : e;
}
const Ks = {
  get: (e, a, t) => a === "__v_raw" ? e : h(Reflect.get(e, a, t)),
  set: (e, a, t, l) => {
    const n = e[a];
    return /* @__PURE__ */ he(n) && !/* @__PURE__ */ he(t) ? (n.value = t, !0) : Reflect.set(e, a, t, l);
  }
};
function ci(e) {
  return /* @__PURE__ */ fa(e) ? e : new Proxy(e, Ks);
}
class js {
  constructor(a, t, l) {
    this.fn = a, this.setter = t, this._value = void 0, this.dep = new Bl(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = tt - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = l;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    le !== this)
      return Zn(this, !0), !0;
  }
  get value() {
    const a = this.dep.track();
    return ti(this), a && (a.version = this.dep.version), this._value;
  }
  set value(a) {
    this.setter && this.setter(a);
  }
}
// @__NO_SIDE_EFFECTS__
function Ws(e, a, t = !1) {
  let l, n;
  return W(e) ? l = e : (l = e.get, n = e.set), new js(l, n, t);
}
const xt = {}, Et = /* @__PURE__ */ new WeakMap();
let ba;
function Us(e, a = !1, t = ba) {
  if (t) {
    let l = Et.get(t);
    l || Et.set(t, l = []), l.push(e);
  }
}
function Gs(e, a, t = ae) {
  const { immediate: l, deep: n, once: i, scheduler: s, augmentJob: u, call: r } = t, c = (D) => n ? D : /* @__PURE__ */ Pe(D) || n === !1 || n === 0 ? la(D, 1) : la(D);
  let f, V, m, p, x = !1, _ = !1;
  if (/* @__PURE__ */ he(e) ? (V = () => e.value, x = /* @__PURE__ */ Pe(e)) : /* @__PURE__ */ fa(e) ? (V = () => c(e), x = !0) : N(e) ? (_ = !0, x = e.some((D) => /* @__PURE__ */ fa(D) || /* @__PURE__ */ Pe(D)), V = () => e.map((D) => {
    if (/* @__PURE__ */ he(D))
      return D.value;
    if (/* @__PURE__ */ fa(D))
      return c(D);
    if (W(D))
      return r ? r(D, 2) : D();
  })) : W(e) ? a ? V = r ? () => r(e, 2) : e : V = () => {
    if (m) {
      Je();
      try {
        m();
      } finally {
        Xe();
      }
    }
    const D = ba;
    ba = f;
    try {
      return r ? r(e, 3, [p]) : e(p);
    } finally {
      ba = D;
    }
  } : V = ze, a && n) {
    const D = V, ne = n === !0 ? 1 / 0 : n;
    V = () => la(D(), ne);
  }
  const k = ys(), F = () => {
    f.stop(), k && k.active && Dl(k.effects, f);
  };
  if (i && a) {
    const D = a;
    a = (...ne) => {
      try {
        return D(...ne);
      } finally {
        F();
      }
    };
  }
  let T = _ ? new Array(e.length).fill(xt) : xt;
  const B = (D) => {
    if (!(!(f.flags & 1) || !f.dirty && !D))
      if (a) {
        const ne = f.run();
        if (D || n || x || (_ ? ne.some((_e, O) => Ge(_e, T[O])) : Ge(ne, T))) {
          const _e = ba;
          Je();
          try {
            m && m(), ba = f;
            const O = [
              ne,
              // pass undefined as the old value when it's changed for the first time
              T === xt ? void 0 : _ && T[0] === xt ? [] : T,
              p
            ];
            T = ne, r ? r(a, 3, O) : (
              // @ts-expect-error
              a(...O)
            );
          } finally {
            ba = _e, Xe();
          }
        }
      } else
        f.run();
  };
  return u && u(B), f = new Yn(V), f.scheduler = s ? () => s(B, !1) : B, p = (D) => Us(D, !1, f), m = f.onStop = () => {
    const D = Et.get(f);
    if (D) {
      if (r)
        r(D, 4);
      else
        for (const ne of D) ne();
      Et.delete(f);
    }
  }, a ? l ? B(!0) : T = f.run() : s ? s(B.bind(null, !0), !0) : f.run(), F.pause = f.pause.bind(f), F.resume = f.resume.bind(f), F.stop = F, F;
}
function la(e, a = 1 / 0, t) {
  if (a <= 0 || !X(e) || e.__v_skip || (t = t || /* @__PURE__ */ new Map(), (t.get(e) || 0) >= a))
    return e;
  if (t.set(e, a), a--, /* @__PURE__ */ he(e))
    la(e.value, a, t);
  else if (N(e))
    for (let l = 0; l < e.length; l++)
      la(e[l], a, t);
  else if (kt(e) || oa(e))
    e.forEach((l) => {
      la(l, a, t);
    });
  else if (Un(e)) {
    for (const l in e)
      la(e[l], a, t);
    for (const l of Object.getOwnPropertySymbols(e))
      Object.prototype.propertyIsEnumerable.call(e, l) && la(e[l], a, t);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function dt(e, a, t, l) {
  try {
    return l ? e(...l) : e();
  } catch (n) {
    qt(n, a, t);
  }
}
function $e(e, a, t, l) {
  if (W(e)) {
    const n = dt(e, a, t, l);
    return n && jn(n) && n.catch((i) => {
      qt(i, a, t, void 0, !0);
    }), n;
  }
  if (N(e)) {
    const n = [];
    for (let i = 0; i < e.length; i++)
      n.push($e(e[i], a, t, l));
    return n;
  }
}
function qt(e, a, t, l = !0, n = !1) {
  const i = a ? a.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: u } = a && a.appContext.config || ae;
  if (a) {
    let r = a.parent;
    const c = a.proxy, f = `https://vuejs.org/error-reference/#runtime-${t}`;
    for (; r; ) {
      const V = r.ec;
      if (V && !r.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!n || r.scope.active)) {
        for (let m = 0; m < V.length; m++)
          if (V[m](e, c, f) === !1)
            return;
      }
      r = r.parent;
    }
    if (s) {
      Je(), dt(s, null, 10, [
        e,
        c,
        f
      ]), Xe();
      return;
    }
  }
  zs(e, t, i, l, u);
}
function zs(e, a, t, l = !0, n = !1) {
  if (n)
    throw e;
  console.error(e);
}
const be = [];
let Te = -1;
const je = [];
let ra = null, ka = 0;
const mi = /* @__PURE__ */ Promise.resolve();
let Ft = null;
function jl(e) {
  const a = Ft || mi;
  return e ? a.then(this ? e.bind(this) : e) : a;
}
function qs(e) {
  let a = Te + 1, t = be.length;
  for (; a < t; ) {
    const l = a + t >>> 1, n = be[l], i = nt(n);
    i < e || i === e && n.flags & 2 ? a = l + 1 : t = l;
  }
  return a;
}
function Wl(e) {
  if (!(e.flags & 1)) {
    const a = nt(e), t = be[be.length - 1];
    !t || // fast path when the job id is larger than the tail
    !(e.flags & 2) && a >= nt(t) ? be.push(e) : be.splice(qs(a), 0, e), e.flags |= 1, Vi();
  }
}
function Vi() {
  Ft || (Ft = mi.then(hi));
}
function Js(e) {
  if (!N(e))
    ra && e.id === -1 ? ra.splice(ka + 1, 0, e) : e.flags & 1 || (je.push(e), e.flags |= 1);
  else
    for (let a = 0; a < e.length; a++)
      je.push(e[a]);
  Vi();
}
function pi(e, a, t, l = Te + 1) {
  for (; l < be.length; l++) {
    const n = be[l];
    if (n && n.flags & 2) {
      if (e && n.id !== e.uid || a !== void 0 && !(n.id >= a))
        continue;
      be.splice(l, 1), l = e ? l - 1 : Te, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
    }
  }
}
function gi(e, a, t = 0) {
  if (je.length) {
    let l = je, n = 0;
    if (a) {
      l = [];
      for (let s = 0; s < je.length; s++) {
        const u = je[s];
        (u.i !== void 0 ? !u.i || u.i.uid < t : a.has(u)) ? je[n++] = u : l.push(u);
      }
    }
    const i = [...new Set(l)].sort((s, u) => nt(s) - nt(u));
    if (je.length = n, ra) {
      for (let s = 0; s < i.length; s++)
        ra.push(i[s]);
      return;
    }
    for (ra = i, ka = 0; ka < ra.length; ka++) {
      const s = ra[ka];
      s.flags & 4 && (s.flags &= -2), s.flags & 8 || s(), s.flags &= -2;
    }
    ra = null, ka = 0;
  }
}
let sl = !1;
function Xs(e, a) {
  if (sl) {
    e();
    return;
  }
  const t = a === void 0 ? void 0 : new Set(je);
  e(), sl = !0;
  try {
    pi(void 0, a), gi(void 0, t, a);
  } finally {
    sl = !1;
  }
}
const nt = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function hi(e) {
  try {
    for (Te = 0; Te < be.length; Te++) {
      const a = be[Te];
      a && !(a.flags & 8) && (a.flags & 4 && (a.flags &= -2), dt(
        a,
        a.i,
        a.i ? 15 : 14
      ), a.flags & 4 || (a.flags &= -2));
    }
  } finally {
    for (; Te < be.length; Te++) {
      const a = be[Te];
      a && (a.flags &= -2);
    }
    Te = -1, be.length = 0, gi(), Ft = null, (be.length || je.length) && hi();
  }
}
let Me = null, xi = null;
function Ot(e) {
  const a = Me;
  return Me = e, xi = e && e.type.__scopeId || null, a;
}
function Ys(e, a = Me, t) {
  if (!a || e._n)
    return e;
  const l = (...n) => {
    l._d && Lt(-1);
    const i = Ot(a), s = wa.length;
    let u;
    try {
      u = e(...n);
    } finally {
      for (let r = wa.length; r > s; r--) Ki();
      Ot(i), l._d && Lt(1);
    }
    return u;
  };
  return l._n = !0, l._c = !0, l._d = !0, l;
}
function vi(e, a) {
  if (Me === null)
    return e;
  const t = Qt(Me), l = e.dirs || (e.dirs = []);
  for (let n = 0; n < a.length; n++) {
    let [i, s, u, r = ae] = a[n];
    i && (W(i) && (i = {
      mounted: i,
      updated: i
    }), i.deep && la(s), l.push({
      dir: i,
      instance: t,
      value: s,
      oldValue: void 0,
      arg: u,
      modifiers: r
    }));
  }
  return e;
}
function xa(e, a, t, l) {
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
    s ? r.oldValue = s[u].value : l === "mounted" && r.oldValue !== void 0 && (r = fe({}, r, { oldValue: void 0 }));
    let c = r.dir[l];
    c && (Je(), $e(c, t, 8, [
      e.el,
      r,
      n,
      a
    ]), Xe());
  }
}
function Qs(e, a) {
  if (ye) {
    let t = ye.provides;
    const l = ye.parent && ye.parent.provides;
    l === t && (t = ye.provides = Object.create(l)), t[e] = a;
  }
}
function ke(e, a, t = !1) {
  const l = Yu();
  if (l || Fa) {
    let n = Fa ? Fa._context.provides : l ? l.parent == null || l.ce ? l.vnode.appContext && l.vnode.appContext.provides : l.parent.provides : void 0;
    if (n && e in n)
      return n[e];
    if (arguments.length > 1)
      return t && W(a) ? a.call(l && l.proxy) : a;
  }
}
const Zs = /* @__PURE__ */ Symbol.for("v-scx"), eu = () => ke(Zs);
function ul(e, a, t) {
  return bi(e, a, t);
}
function bi(e, a, t = ae) {
  const { immediate: l, deep: n, flush: i, once: s } = t, u = fe({}, t), r = a && l || !a && i !== "post";
  let c;
  if (ft) {
    if (i === "sync") {
      const p = eu();
      c = p.__watcherHandles || (p.__watcherHandles = []);
    } else if (!r) {
      const p = () => {
      };
      return p.stop = ze, p.resume = ze, p.pause = ze, p;
    }
  }
  const f = ye;
  u.call = (p, x, _) => $e(p, f, x, _);
  let V = !1;
  i === "post" ? u.scheduler = (p) => {
    p.i = f, ve(p, f && f.suspense);
  } : i !== "sync" && (V = !0, u.scheduler = (p, x) => {
    x ? p() : Wl(p);
  }), u.augmentJob = (p) => {
    a && (p.flags |= 4), V && (p.flags |= 2, f && (p.id = f.uid, p.i = f));
  };
  const m = Gs(e, a, u);
  return ft && (c ? c.push(m) : r && m()), m;
}
function au(e, a, t) {
  const l = this.proxy, n = ue(e) ? e.includes(".") ? yi(l, e) : () => l[e] : e.bind(l, l);
  let i;
  W(a) ? i = a : (i = a.handler, t = a);
  const s = ct(this), u = bi(n, i.bind(l), t);
  return s(), u;
}
function yi(e, a) {
  const t = a.split(".");
  return () => {
    let l = e;
    for (let n = 0; n < t.length && l; n++)
      l = l[t[n]];
    return l;
  };
}
const tu = /* @__PURE__ */ Symbol("_vte"), Jt = (e) => e.__isTeleport, rl = /* @__PURE__ */ Symbol("_leaveCb");
function lu(e) {
  let a = e[0];
  if (e.length > 1) {
    for (const t of e)
      if (t.type !== Ie) {
        a = t;
        break;
      }
  }
  return a;
}
function _i(e) {
  if (!Ul(e))
    return Jt(e.type) && e.children ? lu(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: a, children: t } = e;
  if (t) {
    if (a & 16)
      return t[0];
    if (a & 32 && W(t.default))
      return t.default();
  }
}
function Ja(e, a) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = a;
    const t = e.component.subTree;
    Ja(
      Jt(t.type) && _i(t) || t,
      a
    );
  } else if (e.shapeFlag & 128) {
    const t = e.suspense;
    if (t) {
      const l = t.isHydrating ? t.pendingBranch : t.activeBranch;
      l && Ja(l, a.clone(l));
    } else
      e.ssContent.transition = a.clone(e.ssContent), e.ssFallback.transition = a.clone(e.ssFallback);
  } else if (e.transition = a, e.type === z && N(e.children)) {
    const t = ki(e.children, !1);
    t && Ja(t, a);
  }
}
function Cl(e) {
  if (e.component)
    return Cl(e.component.subTree);
  if (e.type === z) {
    const a = N(e.children) && ki(e.children, !1);
    return a ? Cl(a) : void 0;
  }
  if (e.type !== Ie)
    return e;
}
// @__NO_SIDE_EFFECTS__
function ma(e, a) {
  return W(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    fe({ name: e.name }, a, { setup: e })
  ) : e;
}
function Si(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function fn(e, a) {
  let t;
  return !!((t = Object.getOwnPropertyDescriptor(e, a)) && !t.configurable);
}
const Dt = /* @__PURE__ */ new WeakMap();
function Xa(e, a, t, l, n = !1) {
  if (N(e)) {
    e.forEach(
      (_, k) => Xa(
        _,
        a && (N(a) ? a[k] : a),
        t,
        l,
        n
      )
    );
    return;
  }
  if (Ya(l) && !n) {
    l.shapeFlag & 512 && l.type.__asyncResolved && l.component.subTree.component && Xa(e, a, t, l.component.subTree);
    return;
  }
  const i = l.shapeFlag & 4 ? Qt(l.component) : l.el, s = n ? null : i, { i: u, r } = e, c = a && a.r, f = u.refs === ae ? u.refs = {} : u.refs, V = u.setupState, m = /* @__PURE__ */ q(V), p = V === ae ? Kn : (_) => fn(f, _) ? !1 : G(m, _), x = (_, k) => !(k && fn(f, k));
  if (c != null && c !== r) {
    if (dn(a), ue(c))
      f[c] = null, p(c) && (V[c] = null);
    else if (/* @__PURE__ */ he(c)) {
      const _ = a;
      x(c, _.k) && (c.value = null), _.k && (f[_.k] = null);
    }
  }
  if (W(r))
    dt(r, u, 12, [s, f]);
  else {
    const _ = ue(r), k = /* @__PURE__ */ he(r);
    if (_ || k) {
      const F = () => {
        if (e.f) {
          const T = _ ? p(r) ? V[r] : f[r] : x() || !e.k ? r.value : f[e.k];
          if (n)
            N(T) && Dl(T, i);
          else if (N(T))
            T.includes(i) || T.push(i);
          else if (_)
            f[r] = [i], p(r) && (V[r] = f[r]);
          else {
            const B = [i];
            x(r, e.k) && (r.value = B), e.k && (f[e.k] = B);
          }
        } else _ ? (f[r] = s, p(r) && (V[r] = s)) : k && (x(r, e.k) && (r.value = s), e.k && (f[e.k] = s));
      };
      if (s) {
        const T = () => {
          F(), Dt.delete(e);
        };
        T.id = -1, Dt.set(e, T), ve(T, t);
      } else
        dn(e), F();
    }
  }
}
function dn(e) {
  const a = Dt.get(e);
  a && (a.flags |= 8, Dt.delete(e));
}
jt().requestIdleCallback;
jt().cancelIdleCallback;
const Ya = (e) => !!e.type.__asyncLoader, Ul = (e) => e.type.__isKeepAlive;
function nu(e, a) {
  wi(e, "a", a);
}
function iu(e, a) {
  wi(e, "da", a);
}
function wi(e, a, t = ye) {
  const l = e.__wdc || (e.__wdc = () => {
    let n = t;
    for (; n; ) {
      if (n.isDeactivated)
        return;
      n = n.parent;
    }
    return e();
  });
  if (it(a, l, t), t) {
    let n = t.parent;
    for (; n && n.parent; )
      Ul(n.parent.vnode) && su(l, a, t, n), n = n.parent;
  }
}
function su(e, a, t, l) {
  const n = it(
    a,
    e,
    l,
    !0
    /* prepend */
  ), i = it(
    "um",
    () => Dl(l[a], n),
    t
  );
  i.flags = 16;
}
function it(e, a, t = ye, l = !1) {
  if (t) {
    const n = t[e] || (t[e] = []), i = a.__weh || (a.__weh = (...s) => {
      Je();
      const u = ct(t), r = $e(a, t, e, s);
      return u(), Xe(), r;
    });
    return l ? n.unshift(i) : n.push(i), i;
  }
}
const na = (e) => (a, t = ye) => {
  (!ft || e === "sp") && it(e, (...l) => a(...l), t);
}, uu = na("bm"), ru = na("m"), ou = na(
  "bu"
), fu = na("u"), du = na(
  "bum"
), cu = na("um"), mu = na(
  "sp"
), Vu = na("rtg"), pu = na("rtc");
function gu(e, a = ye) {
  it("ec", e, a);
}
const hu = /* @__PURE__ */ Symbol.for("v-ndc");
function pe(e, a, t, l) {
  let n;
  const i = t, s = N(e);
  if (s || ue(e)) {
    const u = s && /* @__PURE__ */ fa(e);
    let r = !1, c = !1;
    u && (r = !/* @__PURE__ */ Pe(e), c = /* @__PURE__ */ Ye(e), e = Gt(e)), n = new Array(e.length);
    for (let f = 0, V = e.length; f < V; f++)
      n[f] = a(
        r ? c ? da(Ee(e[f])) : Ee(e[f]) : e[f],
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
  else if (X(e))
    if (e[Symbol.iterator])
      n = Array.from(
        e,
        (u, r) => a(u, r, void 0, i)
      );
    else {
      const u = Object.keys(e);
      n = new Array(u.length);
      for (let r = 0, c = u.length; r < c; r++) {
        const f = u[r];
        n[r] = a(e[f], f, r, i);
      }
    }
  else
    n = [];
  return n;
}
const Al = (e) => e ? zi(e) ? Qt(e) : Al(e.parent) : null, Qa = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ fe(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => Al(e.parent),
    $root: (e) => Al(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Ai(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Wl(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = jl.bind(e.proxy)),
    $watch: (e) => au.bind(e)
  })
), ol = (e, a) => e !== ae && !e.__isScriptSetup && G(e, a), xu = {
  get({ _: e }, a) {
    if (a === "__v_skip")
      return !0;
    const { ctx: t, setupState: l, data: n, props: i, accessCache: s, type: u, appContext: r } = e;
    if (a[0] !== "$") {
      const m = s[a];
      if (m !== void 0)
        switch (m) {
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
        if (ol(l, a))
          return s[a] = 1, l[a];
        if (n !== ae && G(n, a))
          return s[a] = 2, n[a];
        if (G(i, a))
          return s[a] = 3, i[a];
        if (t !== ae && G(t, a))
          return s[a] = 4, t[a];
        Ml && (s[a] = 0);
      }
    }
    const c = Qa[a];
    let f, V;
    if (c)
      return a === "$attrs" && ge(e.attrs, "get", ""), c(e);
    if (
      // css module (injected by vue-loader)
      (f = u.__cssModules) && (f = f[a])
    )
      return f;
    if (t !== ae && G(t, a))
      return s[a] = 4, t[a];
    if (
      // global properties
      V = r.config.globalProperties, G(V, a)
    )
      return V[a];
  },
  set({ _: e }, a, t) {
    const { data: l, setupState: n, ctx: i } = e;
    return ol(n, a) ? (n[a] = t, !0) : l !== ae && G(l, a) ? (l[a] = t, !0) : G(e.props, a) || a[0] === "$" && a.slice(1) in e ? !1 : (i[a] = t, !0);
  },
  has({
    _: { data: e, setupState: a, accessCache: t, ctx: l, appContext: n, props: i, type: s }
  }, u) {
    let r;
    return !!(t[u] || e !== ae && u[0] !== "$" && G(e, u) || ol(a, u) || G(i, u) || G(l, u) || G(Qa, u) || G(n.config.globalProperties, u) || (r = s.__cssModules) && r[u]);
  },
  defineProperty(e, a, t) {
    return t.get != null ? e._.accessCache[a] = 0 : G(t, "value") && this.set(e, a, t.value, null), Reflect.defineProperty(e, a, t);
  }
};
function cn(e) {
  return N(e) ? e.reduce(
    (a, t) => (a[t] = null, a),
    {}
  ) : e;
}
let Ml = !0;
function vu(e) {
  const a = Ai(e), t = e.proxy, l = e.ctx;
  Ml = !1, a.beforeCreate && mn(a.beforeCreate, e, "bc");
  const {
    // state
    data: n,
    computed: i,
    methods: s,
    watch: u,
    provide: r,
    inject: c,
    // lifecycle
    created: f,
    beforeMount: V,
    mounted: m,
    beforeUpdate: p,
    updated: x,
    activated: _,
    deactivated: k,
    beforeDestroy: F,
    beforeUnmount: T,
    destroyed: B,
    unmounted: D,
    render: ne,
    renderTracked: _e,
    renderTriggered: O,
    errorCaptured: j,
    serverPrefetch: ie,
    // public API
    expose: sa,
    inheritAttrs: Va,
    // assets
    components: pa,
    directives: Aa,
    filters: La
  } = a;
  if (c && bu(c, l, null), s)
    for (const Q in s) {
      const te = s[Q];
      W(te) && (l[Q] = te.bind(t));
    }
  if (n) {
    const Q = n.call(t, t);
    X(Q) && (e.data = /* @__PURE__ */ zt(Q));
  }
  if (Ml = !0, i)
    for (const Q in i) {
      const te = i[Q], ga = W(te) ? te.bind(t, t) : W(te.get) ? te.get.bind(t, t) : ze, Vt = !W(te) && W(te.set) ? te.set.bind(t) : ze, ha = se({
        get: ga,
        set: Vt
      });
      Object.defineProperty(l, Q, {
        enumerable: !0,
        configurable: !0,
        get: () => ha.value,
        set: (Oe) => ha.value = Oe
      });
    }
  if (u)
    for (const Q in u)
      Ci(u[Q], l, t, Q);
  if (r) {
    const Q = W(r) ? r.call(t) : r;
    Reflect.ownKeys(Q).forEach((te) => {
      Qs(te, Q[te]);
    });
  }
  f && mn(f, e, "c");
  function de(Q, te) {
    N(te) ? te.forEach((ga) => Q(ga.bind(t))) : te && Q(te.bind(t));
  }
  if (de(uu, V), de(ru, m), de(ou, p), de(fu, x), de(nu, _), de(iu, k), de(gu, j), de(pu, _e), de(Vu, O), de(du, T), de(cu, D), de(mu, ie), N(sa))
    if (sa.length) {
      const Q = e.exposed || (e.exposed = {});
      sa.forEach((te) => {
        Object.defineProperty(Q, te, {
          get: () => t[te],
          set: (ga) => t[te] = ga,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  ne && e.render === ze && (e.render = ne), Va != null && (e.inheritAttrs = Va), pa && (e.components = pa), Aa && (e.directives = Aa), ie && Si(e);
}
function bu(e, a, t = ze) {
  N(e) && (e = Pl(e));
  for (const l in e) {
    const n = e[l];
    let i;
    X(n) ? "default" in n ? i = ke(
      n.from || l,
      n.default,
      !0
    ) : i = ke(n.from || l) : i = ke(n), /* @__PURE__ */ he(i) ? Object.defineProperty(a, l, {
      enumerable: !0,
      configurable: !0,
      get: () => i.value,
      set: (s) => i.value = s
    }) : a[l] = i;
  }
}
function mn(e, a, t) {
  $e(
    N(e) ? e.map((l) => l.bind(a.proxy)) : e.bind(a.proxy),
    a,
    t
  );
}
function Ci(e, a, t, l) {
  let n = l.includes(".") ? yi(t, l) : () => t[l];
  if (ue(e)) {
    const i = a[e];
    W(i) && ul(n, i);
  } else if (W(e))
    ul(n, e.bind(t));
  else if (X(e))
    if (N(e))
      e.forEach((i) => Ci(i, a, t, l));
    else {
      const i = W(e.handler) ? e.handler.bind(t) : a[e.handler];
      W(i) && ul(n, i, e);
    }
}
function Ai(e) {
  const a = e.type, { mixins: t, extends: l } = a, {
    mixins: n,
    optionsCache: i,
    config: { optionMergeStrategies: s }
  } = e.appContext, u = i.get(a);
  let r;
  return u ? r = u : !n.length && !t && !l ? r = a : (r = {}, n.length && n.forEach(
    (c) => Tt(r, c, s, !0)
  ), Tt(r, a, s)), X(a) && i.set(a, r), r;
}
function Tt(e, a, t, l = !1) {
  const { mixins: n, extends: i } = a;
  i && Tt(e, i, t, !0), n && n.forEach(
    (s) => Tt(e, s, t, !0)
  );
  for (const s in a)
    if (!(l && s === "expose")) {
      const u = yu[s] || t && t[s];
      e[s] = u ? u(e[s], a[s]) : a[s];
    }
  return e;
}
const yu = {
  data: Vn,
  props: pn,
  emits: pn,
  // objects
  methods: ja,
  computed: ja,
  // lifecycle
  beforeCreate: xe,
  created: xe,
  beforeMount: xe,
  mounted: xe,
  beforeUpdate: xe,
  updated: xe,
  beforeDestroy: xe,
  beforeUnmount: xe,
  destroyed: xe,
  unmounted: xe,
  activated: xe,
  deactivated: xe,
  errorCaptured: xe,
  serverPrefetch: xe,
  // assets
  components: ja,
  directives: ja,
  // watch
  watch: Su,
  // provide / inject
  provide: Vn,
  inject: _u
};
function Vn(e, a) {
  return a ? e ? function() {
    return fe(
      W(e) ? e.call(this, this) : e,
      W(a) ? a.call(this, this) : a
    );
  } : a : e;
}
function _u(e, a) {
  return ja(Pl(e), Pl(a));
}
function Pl(e) {
  if (N(e)) {
    const a = {};
    for (let t = 0; t < e.length; t++)
      a[e[t]] = e[t];
    return a;
  }
  return e;
}
function xe(e, a) {
  return e ? [...new Set([].concat(e, a))] : a;
}
function ja(e, a) {
  return e ? fe(/* @__PURE__ */ Object.create(null), e, a) : a;
}
function pn(e, a) {
  return e ? N(e) && N(a) ? [.../* @__PURE__ */ new Set([...e, ...a])] : fe(
    /* @__PURE__ */ Object.create(null),
    cn(e),
    cn(a ?? {})
  ) : a;
}
function Su(e, a) {
  if (!e) return a;
  if (!a) return e;
  const t = fe(/* @__PURE__ */ Object.create(null), e);
  for (const l in a)
    t[l] = xe(e[l], a[l]);
  return t;
}
function Mi() {
  return {
    app: null,
    config: {
      isNativeTag: Kn,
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
let wu = 0;
function Cu(e, a) {
  return function(l, n = null) {
    W(l) || (l = fe({}, l)), n != null && !X(n) && (n = null);
    const i = Mi(), s = /* @__PURE__ */ new WeakSet(), u = [];
    let r = !1;
    const c = i.app = {
      _uid: wu++,
      _component: l,
      _props: n,
      _container: null,
      _context: i,
      _instance: null,
      version: nr,
      get config() {
        return i.config;
      },
      set config(f) {
      },
      use(f, ...V) {
        return s.has(f) || (f && W(f.install) ? (s.add(f), f.install(c, ...V)) : W(f) && (s.add(f), f(c, ...V))), c;
      },
      mixin(f) {
        return i.mixins.includes(f) || i.mixins.push(f), c;
      },
      component(f, V) {
        return V ? (i.components[f] = V, c) : i.components[f];
      },
      directive(f, V) {
        return V ? (i.directives[f] = V, c) : i.directives[f];
      },
      mount(f, V, m) {
        if (!r) {
          const p = c._ceVNode || K(l, n);
          return p.appContext = i, m === !0 ? m = "svg" : m === !1 && (m = void 0), e(p, f, m), r = !0, c._container = f, f.__vue_app__ = c, Qt(p.component);
        }
      },
      onUnmount(f) {
        u.push(f);
      },
      unmount() {
        r && ($e(
          u,
          c._instance,
          16
        ), e(null, c._container), delete c._container.__vue_app__);
      },
      provide(f, V) {
        return i.provides[f] = V, c;
      },
      runWithContext(f) {
        const V = Fa;
        Fa = c;
        try {
          return f();
        } finally {
          Fa = V;
        }
      }
    };
    return c;
  };
}
let Fa = null;
const Au = (e, a) => a === "modelValue" || a === "model-value" ? e.modelModifiers : e[`${a}Modifiers`] || e[`${Le(a)}Modifiers`] || e[`${ca(a)}Modifiers`];
function Mu(e, a, ...t) {
  if (e.isUnmounted) return;
  const l = e.vnode.props || ae;
  let n = t;
  const i = a.startsWith("update:"), s = i && Au(l, a.slice(7));
  s && (s.trim && (n = t.map((f) => ue(f) ? f.trim() : f)), s.number && (n = n.map(Ll)));
  let u, r = l[u = al(a)] || // also try camelCase event handler (#2249)
  l[u = al(Le(a))];
  !r && i && (r = l[u = al(ca(a))]), r && $e(
    r,
    e,
    6,
    n
  );
  const c = l[u + "Once"];
  if (c) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[u])
      return;
    e.emitted[u] = !0, $e(
      c,
      e,
      6,
      n
    );
  }
}
const Pu = /* @__PURE__ */ new WeakMap();
function Pi(e, a, t = !1) {
  const l = t ? Pu : a.emitsCache, n = l.get(e);
  if (n !== void 0)
    return n;
  const i = e.emits;
  let s = {}, u = !1;
  if (!W(e)) {
    const r = (c) => {
      const f = Pi(c, a, !0);
      f && (u = !0, fe(s, f));
    };
    !t && a.mixins.length && a.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
  }
  return !i && !u ? (X(e) && l.set(e, null), null) : (N(i) ? i.forEach((r) => s[r] = null) : fe(s, i), X(e) && l.set(e, s), s);
}
function Xt(e, a) {
  return !e || !Nt(a) ? !1 : (a = a.slice(2), a = a === "Once" ? a : a.replace(/Once$/, ""), G(e, a[0].toLowerCase() + a.slice(1)) || G(e, ca(a)) || G(e, a));
}
function gn(e) {
  const {
    type: a,
    vnode: t,
    proxy: l,
    withProxy: n,
    propsOptions: [i],
    slots: s,
    attrs: u,
    emit: r,
    render: c,
    renderCache: f,
    props: V,
    data: m,
    setupState: p,
    ctx: x,
    inheritAttrs: _
  } = e, k = Ot(e);
  let F, T;
  try {
    if (t.shapeFlag & 4) {
      const D = n || l, ne = D;
      F = We(
        c.call(
          ne,
          D,
          f,
          V,
          p,
          m,
          x
        )
      ), T = u;
    } else {
      const D = a;
      F = We(
        D.length > 1 ? D(
          V,
          { attrs: u, slots: s, emit: r }
        ) : D(
          V,
          null
        )
      ), T = a.props ? u : ku(u);
    }
  } catch (D) {
    wa.length = 0, qt(D, e, 1), F = K(Ie);
  }
  let B = F;
  if (T && _ !== !1) {
    const D = Object.keys(T), { shapeFlag: ne } = B;
    D.length && ne & 7 && (i && D.some(Ht) && (T = Eu(
      T,
      i
    )), B = Oa(B, T, !1, !0));
  }
  if (t.dirs && (B = Oa(B, null, !1, !0), B.dirs = B.dirs ? B.dirs.concat(t.dirs) : t.dirs), t.transition) {
    const D = Jt(B.type) && _i(B) || B;
    Ja(D, t.transition);
  }
  return F = B, Ot(k), F;
}
function ki(e, a = !0) {
  let t;
  for (let l = 0; l < e.length; l++) {
    const n = e[l];
    if (rt(n)) {
      if (n.type !== Ie || n.children === "v-if") {
        if (t)
          return;
        t = n;
      }
    } else
      return;
  }
  return t;
}
const ku = (e) => {
  let a;
  for (const t in e)
    (t === "class" || t === "style" || Nt(t)) && ((a || (a = {}))[t] = e[t]);
  return a;
}, Eu = (e, a) => {
  const t = {};
  for (const l in e)
    (!Ht(l) || !(l.slice(9) in a)) && (t[l] = e[l]);
  return t;
};
function Fu(e, a, t) {
  const { props: l, children: n, component: i } = e, { props: s, children: u, patchFlag: r } = a, c = i.emitsOptions;
  if (a.dirs || a.transition)
    return !0;
  if (t && r >= 0) {
    if (r & 1024)
      return !0;
    if (r & 16)
      return l ? hn(l, s, c) : !!s;
    if (r & 8) {
      const f = a.dynamicProps;
      for (let V = 0; V < f.length; V++) {
        const m = f[V];
        if (Ei(s, l, m) && !Xt(c, m))
          return !0;
      }
    }
  } else
    return (n || u) && (!u || !u.$stable) ? !0 : l === s ? !1 : l ? s ? hn(l, s, c) : !0 : !!s;
  return !1;
}
function hn(e, a, t) {
  const l = Object.keys(a);
  if (l.length !== Object.keys(e).length)
    return !0;
  for (let n = 0; n < l.length; n++) {
    const i = l[n];
    if (!G(e, i) || Ei(a, e, i) && !Xt(t, i))
      return !0;
  }
  return !1;
}
function Ei(e, a, t) {
  const l = e[t], n = a[t];
  return t === "style" && X(l) && X(n) ? !Ut(l, n) : l !== n;
}
function Ou({ vnode: e, parent: a, suspense: t }, l) {
  for (; a; ) {
    const n = a.subTree;
    if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = l, e = n), n === e)
      (e = a.vnode).el = l, a = a.parent;
    else
      break;
  }
  t && t.activeBranch === e && (t.vnode.el = l);
}
const Fi = {}, Oi = () => Object.create(Fi), Di = (e) => Object.getPrototypeOf(e) === Fi;
function Du(e, a, t, l = !1) {
  const n = {}, i = Oi();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Ti(e, a, n, i);
  for (const s in e.propsOptions[0])
    s in n || (n[s] = void 0);
  t ? e.props = l ? n : /* @__PURE__ */ Is(n) : e.type.props ? e.props = n : e.props = i, e.attrs = i;
}
function Tu(e, a, t, l) {
  const {
    props: n,
    attrs: i,
    vnode: { patchFlag: s }
  } = e, u = /* @__PURE__ */ q(n), [r] = e.propsOptions;
  let c = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (l || s > 0) && !(s & 16)
  ) {
    if (s & 8) {
      const f = e.vnode.dynamicProps;
      for (let V = 0; V < f.length; V++) {
        let m = f[V];
        if (Xt(e.emitsOptions, m))
          continue;
        const p = a[m];
        if (r)
          if (G(i, m))
            p !== i[m] && (i[m] = p, c = !0);
          else {
            const x = Le(m);
            n[x] = kl(
              r,
              u,
              x,
              p,
              e,
              !1
            );
          }
        else
          p !== i[m] && (i[m] = p, c = !0);
      }
    }
  } else {
    Ti(e, a, n, i) && (c = !0);
    let f;
    for (const V in u)
      (!a || // for camelCase
      !G(a, V) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((f = ca(V)) === V || !G(a, f))) && (r ? t && // for camelCase
      (t[V] !== void 0 || // for kebab-case
      t[f] !== void 0) && (n[V] = kl(
        r,
        u,
        V,
        void 0,
        e,
        !0
      )) : delete n[V]);
    if (i !== u)
      for (const V in i)
        (!a || !G(a, V)) && (delete i[V], c = !0);
  }
  c && ta(e.attrs, "set", "");
}
function Ti(e, a, t, l) {
  const [n, i] = e.propsOptions;
  let s = !1, u;
  if (a)
    for (let r in a) {
      if (Ga(r))
        continue;
      const c = a[r];
      let f;
      n && G(n, f = Le(r)) ? !i || !i.includes(f) ? t[f] = c : (u || (u = {}))[f] = c : Xt(e.emitsOptions, r) || (!(r in l) || c !== l[r]) && (l[r] = c, s = !0);
    }
  if (i) {
    const r = /* @__PURE__ */ q(t), c = u || ae;
    for (let f = 0; f < i.length; f++) {
      const V = i[f];
      t[V] = kl(
        n,
        r,
        V,
        c[V],
        e,
        !G(c, V)
      );
    }
  }
  return s;
}
function kl(e, a, t, l, n, i) {
  const s = e[t];
  if (s != null) {
    const u = G(s, "default");
    if (u && l === void 0) {
      const r = s.default;
      if (s.type !== Function && !s.skipFactory && W(r)) {
        const { propsDefaults: c } = n;
        if (t in c)
          l = c[t];
        else {
          const f = ct(n);
          l = c[t] = r.call(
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
    ] && (l === "" || l === ca(t)) && (l = !0));
  }
  return l;
}
const Lu = /* @__PURE__ */ new WeakMap();
function Li(e, a, t = !1) {
  const l = t ? Lu : a.propsCache, n = l.get(e);
  if (n)
    return n;
  const i = e.props, s = {}, u = [];
  let r = !1;
  if (!W(e)) {
    const f = (V) => {
      r = !0;
      const [m, p] = Li(V, a, !0);
      fe(s, m), p && u.push(...p);
    };
    !t && a.mixins.length && a.mixins.forEach(f), e.extends && f(e.extends), e.mixins && e.mixins.forEach(f);
  }
  if (!i && !r)
    return X(e) && l.set(e, ya), ya;
  if (N(i))
    for (let f = 0; f < i.length; f++) {
      const V = Le(i[f]);
      xn(V) && (s[V] = ae);
    }
  else if (i)
    for (const f in i) {
      const V = Le(f);
      if (xn(V)) {
        const m = i[f], p = s[V] = N(m) || W(m) ? { type: m } : fe({}, m), x = p.type;
        let _ = !1, k = !0;
        if (N(x))
          for (let F = 0; F < x.length; ++F) {
            const T = x[F], B = W(T) && T.name;
            if (B === "Boolean") {
              _ = !0;
              break;
            } else B === "String" && (k = !1);
          }
        else
          _ = W(x) && x.name === "Boolean";
        p[
          0
          /* shouldCast */
        ] = _, p[
          1
          /* shouldCastTrue */
        ] = k, (_ || G(p, "default")) && u.push(V);
      }
    }
  const c = [s, u];
  return X(e) && l.set(e, c), c;
}
function xn(e) {
  return e[0] !== "$" && !Ga(e);
}
const Gl = (e) => e === "_" || e === "_ctx" || e === "$stable", zl = (e) => N(e) ? e.map(We) : [We(e)], Ru = (e, a, t) => {
  if (a._n)
    return a;
  const l = Ys((...n) => zl(a(...n)), t);
  return l._c = !1, l;
}, Ri = (e, a, t) => {
  const l = e._ctx;
  for (const n in e) {
    if (Gl(n)) continue;
    const i = e[n];
    if (W(i))
      a[n] = Ru(n, i, l);
    else if (i != null) {
      const s = zl(i);
      a[n] = () => s;
    }
  }
}, $i = (e, a) => {
  const t = zl(a);
  e.slots.default = () => t;
}, Ii = (e, a, t) => {
  for (const l in a)
    (t || !Gl(l)) && (e[l] = a[l]);
}, $u = (e, a, t) => {
  const l = e.slots = Oi();
  if (e.vnode.shapeFlag & 32) {
    const n = a._;
    n ? (Ii(l, a, t), t && zn(l, "_", n, !0)) : Ri(a, l);
  } else a && $i(e, a);
}, Iu = (e, a, t) => {
  const { vnode: l, slots: n } = e;
  let i = !0, s = ae;
  if (l.shapeFlag & 32) {
    const u = a._;
    u ? t && u === 1 ? i = !1 : Ii(n, a, t) : (i = !a.$stable, Ri(a, n)), s = a;
  } else a && ($i(e, a), s = { default: 1 });
  if (i)
    for (const u in n)
      !Gl(u) && s[u] == null && delete n[u];
}, ve = Wu;
function Bu(e) {
  return Nu(e);
}
function Nu(e, a) {
  const t = jt();
  t.__VUE__ = !0;
  const {
    insert: l,
    remove: n,
    patchProp: i,
    createElement: s,
    createText: u,
    createComment: r,
    setText: c,
    setElementText: f,
    parentNode: V,
    nextSibling: m,
    setScopeId: p = ze,
    insertStaticContent: x
  } = e, _ = (o, d, g, S = null, v = null, y = null, P = void 0, M = null, A = !!d.dynamicChildren) => {
    if (o === d)
      return;
    o && !Ba(o, d) && (S = pt(o), Oe(o, v, y, !0), o = null), d.patchFlag === -2 && (A = !1, d.dynamicChildren = null), d.dynamicChildren && o && o.dynamicChildren && o.dynamicChildren.hasOnce && (d.dynamicChildren === ya && (d.dynamicChildren = []), d.dynamicChildren.hasOnce = !0);
    const { type: b, ref: R, shapeFlag: E } = d;
    switch (b) {
      case Yt:
        k(o, d, g, S);
        break;
      case Ie:
        F(o, d, g, S);
        break;
      case dl:
        o == null && T(d, g, S, P);
        break;
      case z:
        pa(
          o,
          d,
          g,
          S,
          v,
          y,
          P,
          M,
          A
        );
        break;
      default:
        E & 1 ? ne(
          o,
          d,
          g,
          S,
          v,
          y,
          P,
          M,
          A
        ) : E & 6 ? Aa(
          o,
          d,
          g,
          S,
          v,
          y,
          P,
          M,
          A
        ) : (E & 64 || E & 128) && b.process(
          o,
          d,
          g,
          S,
          v,
          y,
          P,
          M,
          A,
          $a
        );
    }
    R != null && v ? Xa(R, o && o.ref, y, d || o, !d) : R == null && o && o.ref != null && Xa(o.ref, null, y, o, !0);
  }, k = (o, d, g, S) => {
    if (o == null)
      l(
        d.el = u(d.children),
        g,
        S
      );
    else {
      const v = d.el = o.el;
      d.children !== o.children && c(v, d.children);
    }
  }, F = (o, d, g, S) => {
    o == null ? l(
      d.el = r(d.children || ""),
      g,
      S
    ) : d.el = o.el;
  }, T = (o, d, g, S) => {
    [o.el, o.anchor] = x(
      o.children,
      d,
      g,
      S,
      o.el,
      o.anchor
    );
  }, B = ({ el: o, anchor: d }, g, S) => {
    let v;
    for (; o && o !== d; )
      v = m(o), l(o, g, S), o = v;
    l(d, g, S);
  }, D = ({ el: o, anchor: d }) => {
    let g;
    for (; o && o !== d; )
      g = m(o), n(o), o = g;
    n(d);
  }, ne = (o, d, g, S, v, y, P, M, A) => {
    if (d.type === "svg" ? P = "svg" : d.type === "math" && (P = "mathml"), o == null)
      _e(
        d,
        g,
        S,
        v,
        y,
        P,
        M,
        A
      );
    else {
      const b = o.el && o.el._isVueCE ? o.el : null;
      try {
        b && b._beginPatch(), ie(
          o,
          d,
          v,
          y,
          P,
          M,
          A
        );
      } finally {
        b && b._endPatch();
      }
    }
  }, _e = (o, d, g, S, v, y, P, M) => {
    let A, b;
    const { props: R, shapeFlag: E, transition: $, dirs: H } = o;
    if (A = o.el = s(
      o.type,
      y,
      R && R.is,
      R
    ), E & 8 ? f(A, o.children) : E & 16 && j(
      o.children,
      A,
      null,
      S,
      v,
      fl(o, y),
      P,
      M
    ), H && xa(o, null, S, "created"), O(A, o, o.scopeId, P, S), R) {
      for (const Z in R)
        Z !== "value" && !Ga(Z) && i(A, Z, null, R[Z], y, S);
      "value" in R && i(A, "value", null, R.value, y), (b = R.onVnodeBeforeMount) && He(b, S, o);
    }
    H && xa(o, null, S, "beforeMount");
    const U = Hu(v, $);
    U ? $.beforeEnter(A) : $ && !$.persisted && (A[ju] = !0), l(A, d, g), ((b = R && R.onVnodeMounted) || U || H) && ve(() => {
      try {
        b && He(b, S, o), U && $.enter(A), H && xa(o, null, S, "mounted");
      } finally {
      }
    }, v);
  }, O = (o, d, g, S, v) => {
    if (g && p(o, g), S)
      for (let y = 0; y < S.length; y++)
        p(o, S[y]);
    if (v) {
      let y = v.subTree;
      if (d === y || Hi(y.type) && (y.ssContent === d || y.ssFallback === d)) {
        const P = v.vnode;
        O(
          o,
          P,
          P.scopeId,
          P.slotScopeIds,
          v.parent
        );
      }
    }
  }, j = (o, d, g, S, v, y, P, M, A = 0) => {
    for (let b = A; b < o.length; b++) {
      const R = o[b] = M ? aa(o[b]) : We(o[b]);
      _(
        null,
        R,
        d,
        g,
        S,
        v,
        y,
        P,
        M
      );
    }
  }, ie = (o, d, g, S, v, y, P) => {
    const M = d.el = o.el;
    let { patchFlag: A, dynamicChildren: b, dirs: R } = d;
    A |= o.patchFlag & 16;
    const E = o.props || ae, $ = d.props || ae;
    let H;
    if (g && va(g, !1), (H = $.onVnodeBeforeUpdate) && He(H, g, d, o), R && xa(d, o, g, "beforeUpdate"), g && va(g, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    b && (!o.dynamicChildren || o.dynamicChildren.length !== b.length) && (A = 0, P = !1, b = null), (E.innerHTML && $.innerHTML == null || E.textContent && $.textContent == null) && f(M, ""), b ? sa(
      o.dynamicChildren,
      b,
      M,
      g,
      S,
      fl(d, v),
      y
    ) : P || te(
      o,
      d,
      M,
      null,
      g,
      S,
      fl(d, v),
      y,
      !1
    ), A > 0) {
      if (A & 16)
        Va(M, E, $, g, v);
      else if (A & 2 && E.class !== $.class && i(M, "class", null, $.class, v), A & 4 && i(M, "style", E.style, $.style, v), A & 8) {
        const U = d.dynamicProps;
        for (let Z = 0; Z < U.length; Z++) {
          const Y = U[Z], oe = E[Y], ce = $[Y];
          (ce !== oe || Y === "value") && i(M, Y, oe, ce, v, g);
        }
      }
      A & 1 && o.children !== d.children && f(M, d.children);
    } else !P && b == null && Va(M, E, $, g, v);
    ((H = $.onVnodeUpdated) || R) && ve(() => {
      H && He(H, g, d, o), R && xa(d, o, g, "updated");
    }, S);
  }, sa = (o, d, g, S, v, y, P) => {
    for (let M = 0; M < d.length; M++) {
      const A = o[M], b = d[M], R = A.el || Za(A), E = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        R && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (A.type === z || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Ba(A, b) || // - In the case of a component, it could contain anything.
        A.shapeFlag & 198) ? V(R) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          g
        )
      );
      _(
        A,
        b,
        E,
        null,
        S,
        v,
        y,
        P,
        !0
      );
    }
  }, Va = (o, d, g, S, v) => {
    if (d !== g) {
      if (d !== ae)
        for (const y in d)
          !Ga(y) && !(y in g) && i(
            o,
            y,
            d[y],
            null,
            v,
            S
          );
      for (const y in g) {
        if (Ga(y)) continue;
        const P = g[y], M = d[y];
        P !== M && y !== "value" && i(o, y, M, P, v, S);
      }
      "value" in g && i(o, "value", d.value, g.value, v);
    }
  }, pa = (o, d, g, S, v, y, P, M, A) => {
    const b = d.el = o ? o.el : u(""), R = d.anchor = o ? o.anchor : u("");
    let { patchFlag: E, dynamicChildren: $, slotScopeIds: H } = d;
    H && (M = M ? M.concat(H) : H), o == null ? (l(b, g, S), l(R, g, S), j(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      d.children || [],
      g,
      R,
      v,
      y,
      P,
      M,
      A
    )) : E > 0 && E & 64 && $ && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    o.dynamicChildren && o.dynamicChildren.length === $.length ? (sa(
      o.dynamicChildren,
      $,
      g,
      v,
      y,
      P,
      M
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (d.key != null || v && d === v.subTree) && Bi(
      o,
      d,
      !0
      /* shallow */
    )) : te(
      o,
      d,
      g,
      R,
      v,
      y,
      P,
      M,
      A
    );
  }, Aa = (o, d, g, S, v, y, P, M, A) => {
    d.slotScopeIds = M, o == null ? d.shapeFlag & 512 ? v.ctx.activate(
      d,
      g,
      S,
      P,
      A
    ) : La(
      d,
      g,
      S,
      v,
      y,
      P,
      A
    ) : mt(o, d, A);
  }, La = (o, d, g, S, v, y, P) => {
    const M = o.component = Xu(
      o,
      S,
      v
    );
    if (Ul(o) && (M.ctx.renderer = $a), Qu(M, !1, P), M.asyncDep) {
      if (v && v.registerDep(
        M,
        de,
        P,
        y
      ), !o.el) {
        const A = M.subTree = K(Ie);
        F(null, A, d, g), o.placeholder = A.el;
      }
    } else
      de(
        M,
        o,
        d,
        g,
        v,
        y,
        P
      );
  }, mt = (o, d, g) => {
    const S = d.component = o.component;
    if (Fu(o, d, g))
      if (S.asyncDep && !S.asyncResolved) {
        d.el = o.el, d.placeholder = o.placeholder, Q(S, d, g);
        return;
      } else
        S.next = d, S.update();
    else
      d.el = o.el, d.placeholder = o.placeholder, S.vnode = d;
  }, de = (o, d, g, S, v, y, P) => {
    const M = () => {
      if (o.isMounted) {
        let { next: E, bu: $, u: H, parent: U, vnode: Z } = o;
        {
          const Be = Ni(o);
          if (Be) {
            E && (E.el = Z.el, Q(o, E, P)), Be.asyncDep.then(() => {
              const Qe = () => {
                o.job.flags & 8 || (v && v.pendingBranch ? ve(Qe, v) : b());
              };
              Qe.flags = 48, ve(Qe, v);
            });
            return;
          }
        }
        let Y = E, oe;
        va(o, !1), E ? (E.el = Z.el, Q(o, E, P)) : E = Z, $ && wt($), (oe = E.props && E.props.onVnodeBeforeUpdate) && He(oe, U, E, Z), va(o, !0);
        const ce = gn(o), De = o.subTree;
        o.subTree = ce, _(
          De,
          ce,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          V(
            De.el || Za(De)
          ),
          // anchor may have changed if it's in a fragment
          pt(De),
          o,
          v,
          y
        ), E.el = ce.el, Y === null && Ou(o, ce.el), H && ve(H, v), (oe = E.props && E.props.onVnodeUpdated) && ve(
          () => He(oe, U, E, Z),
          v
        );
      } else {
        let E;
        const { el: $, props: H } = d, { bm: U, m: Z, parent: Y, root: oe, type: ce } = o, De = Ya(d);
        va(o, !1), U && wt(U), !De && (E = H && H.onVnodeBeforeMount) && He(E, Y, d), va(o, !0);
        {
          oe.ce && oe.ce._hasShadowRoot() && oe.ce._injectChildStyle(
            ce,
            o.parent ? o.parent.type : void 0
          );
          const Be = o.subTree = gn(o);
          _(
            null,
            Be,
            g,
            S,
            o,
            v,
            y
          ), d.el = Be.el;
        }
        if (Z && ve(Z, v), !De && (E = H && H.onVnodeMounted)) {
          const Be = d;
          ve(
            () => He(E, Y, Be),
            v
          );
        }
        (d.shapeFlag & 256 || Y && Ya(Y.vnode) && Y.vnode.shapeFlag & 256) && o.a && ve(o.a, v), o.isMounted = !0, d = g = S = null;
      }
    };
    o.scope.on();
    const A = o.effect = new Yn(M);
    o.scope.off();
    const b = o.update = A.run.bind(A), R = o.job = A.runIfDirty.bind(A);
    R.i = o, R.id = o.uid, A.scheduler = () => Wl(R), va(o, !0), b();
  }, Q = (o, d, g) => {
    d.component = o;
    const S = o.vnode.props;
    o.vnode = d, o.next = null, Tu(o, d.props, S, g), Iu(o, d.children, g), Je(), pi(o), Xe();
  }, te = (o, d, g, S, v, y, P, M, A = !1) => {
    const b = o && o.children, R = o ? o.shapeFlag : 0, E = d.children, { patchFlag: $, shapeFlag: H } = d;
    if ($ > 0) {
      if ($ & 128) {
        Vt(
          b,
          E,
          g,
          S,
          v,
          y,
          P,
          M,
          A
        );
        return;
      } else if ($ & 256) {
        ga(
          b,
          E,
          g,
          S,
          v,
          y,
          P,
          M,
          A
        );
        return;
      }
    }
    H & 8 ? (R & 16 && Ra(b, v, y), E !== b && f(g, E)) : R & 16 ? H & 16 ? Vt(
      b,
      E,
      g,
      S,
      v,
      y,
      P,
      M,
      A
    ) : Ra(b, v, y, !0) : (R & 8 && f(g, ""), H & 16 && j(
      E,
      g,
      S,
      v,
      y,
      P,
      M,
      A
    ));
  }, ga = (o, d, g, S, v, y, P, M, A) => {
    o = o || ya, d = d || ya;
    const b = o.length, R = d.length, E = Math.min(b, R);
    let $;
    for ($ = 0; $ < E; $++) {
      const H = d[$] = A ? aa(d[$]) : We(d[$]);
      _(
        o[$],
        H,
        g,
        null,
        v,
        y,
        P,
        M,
        A
      );
    }
    b > R ? Ra(
      o,
      v,
      y,
      !0,
      !1,
      E
    ) : j(
      d,
      g,
      S,
      v,
      y,
      P,
      M,
      A,
      E
    );
  }, Vt = (o, d, g, S, v, y, P, M, A) => {
    let b = 0;
    const R = d.length;
    let E = o.length - 1, $ = R - 1;
    for (; b <= E && b <= $; ) {
      const H = o[b], U = d[b] = A ? aa(d[b]) : We(d[b]);
      if (Ba(H, U))
        _(
          H,
          U,
          g,
          null,
          v,
          y,
          P,
          M,
          A
        );
      else
        break;
      b++;
    }
    for (; b <= E && b <= $; ) {
      const H = o[E], U = d[$] = A ? aa(d[$]) : We(d[$]);
      if (Ba(H, U))
        _(
          H,
          U,
          g,
          null,
          v,
          y,
          P,
          M,
          A
        );
      else
        break;
      E--, $--;
    }
    if (b > E) {
      if (b <= $) {
        const H = $ + 1, U = H < R ? d[H].el : S;
        for (; b <= $; )
          _(
            null,
            d[b] = A ? aa(d[b]) : We(d[b]),
            g,
            U,
            v,
            y,
            P,
            M,
            A
          ), b++;
      }
    } else if (b > $)
      for (; b <= E; )
        Oe(o[b], v, y, !0), b++;
    else {
      const H = b, U = b, Z = /* @__PURE__ */ new Map();
      for (b = U; b <= $; b++) {
        const Se = d[b] = A ? aa(d[b]) : We(d[b]);
        Se.key != null && Z.set(Se.key, b);
      }
      let Y, oe = 0;
      const ce = $ - U + 1;
      let De = !1, Be = 0;
      const Qe = new Array(ce);
      for (b = 0; b < ce; b++) Qe[b] = 0;
      for (b = H; b <= E; b++) {
        const Se = o[b];
        if (oe >= ce) {
          Oe(Se, v, y, !0);
          continue;
        }
        let Ne;
        if (Se.key != null)
          Ne = Z.get(Se.key);
        else
          for (Y = U; Y <= $; Y++)
            if (Qe[Y - U] === 0 && Ba(Se, d[Y])) {
              Ne = Y;
              break;
            }
        Ne === void 0 ? Oe(Se, v, y, !0) : (Qe[Ne - U] = b + 1, Ne >= Be ? Be = Ne : De = !0, _(
          Se,
          d[Ne],
          g,
          null,
          v,
          y,
          P,
          M,
          A
        ), oe++);
      }
      const Ql = De ? Ku(Qe) : ya;
      for (Y = Ql.length - 1, b = ce - 1; b >= 0; b--) {
        const Se = U + b, Ne = d[Se], Zl = d[Se + 1], en = Se + 1 < R ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Zl.el || Za(Zl)
        ) : S;
        Qe[b] === 0 ? _(
          null,
          Ne,
          g,
          en,
          v,
          y,
          P,
          M,
          A
        ) : De && (Y < 0 || b !== Ql[Y] ? ha(Ne, g, en, 2) : Y--);
      }
    }
  }, ha = (o, d, g, S, v = null) => {
    const { el: y, type: P, transition: M, children: A, shapeFlag: b } = o;
    if (b & 6) {
      ha(o.component.subTree, d, g, S);
      return;
    }
    if (b & 128) {
      o.suspense.move(d, g, S);
      return;
    }
    if (b & 64) {
      P.move(o, d, g, $a);
      return;
    }
    if (P === z) {
      l(y, d, g);
      for (let E = 0; E < A.length; E++)
        ha(A[E], d, g, S);
      l(o.anchor, d, g);
      return;
    }
    if (P === dl) {
      B(o, d, g);
      return;
    }
    if (S !== 2 && b & 1 && M)
      if (S === 0)
        M.persisted && !y[rl] ? l(y, d, g) : (M.beforeEnter(y), l(y, d, g), ve(() => M.enter(y), v));
      else {
        const { leave: E, delayLeave: $, afterLeave: H } = M, U = () => {
          o.ctx.isUnmounted ? n(y) : l(y, d, g);
        }, Z = () => {
          const Y = y._isLeaving || !!y[rl];
          y._isLeaving && y[rl](
            !0
            /* cancelled */
          ), M.persisted && !Y ? U() : E(y, () => {
            U(), H && H();
          });
        };
        $ ? $(y, U, Z) : Z();
      }
    else
      l(y, d, g);
  }, Oe = (o, d, g, S = !1, v = !1) => {
    const {
      type: y,
      props: P,
      ref: M,
      children: A,
      dynamicChildren: b,
      shapeFlag: R,
      patchFlag: E,
      dirs: $,
      cacheIndex: H,
      memo: U
    } = o;
    if ((E === -2 || b && b.hasOnce) && (v = !1), M != null && (Je(), Xa(M, null, g, o, !0), Xe()), H != null && (!o.ctx || o.ctx === d) && (d.renderCache[H] = void 0), R & 256 && d.ctx.deactivate(o))
      return;
    const Z = R & 1 && $, Y = !Ya(o);
    let oe;
    if (Y && (oe = P && P.onVnodeBeforeUnmount) && He(oe, d, o), R & 6)
      ns(o.component, g, S);
    else {
      if (R & 128) {
        o.suspense.unmount(g, S);
        return;
      }
      Z && xa(o, null, d, "beforeUnmount"), R & 64 ? o.type.remove(
        o,
        d,
        g,
        $a,
        S
      ) : b && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !b.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (y !== z || E > 0 && E & 64) ? Ra(
        b,
        d,
        g,
        !1,
        !0
      ) : (y === z && E & 384 || !v && R & 16) && Ra(A, d, g), S && Jl(o);
    }
    const ce = U != null && H == null;
    (Y && (oe = P && P.onVnodeUnmounted) || Z || ce) && ve(() => {
      oe && He(oe, d, o), Z && xa(o, null, d, "unmounted"), ce && (o.el = null);
    }, g);
  }, Jl = (o) => {
    const { type: d, el: g, anchor: S, transition: v } = o, y = d === z;
    if (y && !v) {
      Xl(g, S);
      return;
    }
    if (d === dl) {
      D(o), v && !v.persisted && v.afterLeave && v.afterLeave();
      return;
    }
    const P = y ? Cl(o) : o, M = () => {
      y ? V(g) && Xl(g, S) : n(g), v && !v.persisted && v.afterLeave && v.afterLeave();
    };
    if (P && P.shapeFlag & 1 && v && !v.persisted) {
      const { leave: A, delayLeave: b } = v, R = P.el, E = () => A(R, M);
      b ? b(R, M, E) : E();
    } else
      M();
  }, Xl = (o, d) => {
    let g;
    for (; o !== d; )
      g = m(o), n(o), o = g;
    n(d);
  }, ns = (o, d, g) => {
    const { bum: S, scope: v, job: y, subTree: P, um: M, m: A, a: b } = o;
    vn(A), vn(b), S && wt(S), v.stop(), y ? (y.flags |= 8, Oe(P, o, d, g)) : P && (P.transition = o.vnode.transition, Oe(P, o, d, g)), M && ve(M, d);
    const R = () => {
      o.isUnmounted = !0;
    };
    R.flags = 16, ve(R, d);
  }, Ra = (o, d, g, S = !1, v = !1, y = 0) => {
    for (let P = y; P < o.length; P++)
      Oe(o[P], d, g, S, v);
  }, pt = (o) => {
    if (o.shapeFlag & 6)
      return pt(o.component.subTree);
    if (o.shapeFlag & 128)
      return o.suspense.next();
    const d = m(o.anchor || o.el), g = d && d[tu];
    return g ? m(g) : d;
  }, Yl = (o, d, g) => {
    const S = o && d._vnode ? void 0 : o && o.component ? o.component.uid : Ju();
    Xs(() => {
      o == null ? d._vnode && Oe(d._vnode, null, null, !0) : _(
        d._vnode || null,
        o,
        d,
        null,
        null,
        null,
        g
      ), d._vnode = o;
    }, S);
  }, $a = {
    p: _,
    um: Oe,
    m: ha,
    r: Jl,
    mt: La,
    mc: j,
    pc: te,
    pbc: sa,
    n: pt,
    o: e
  };
  return {
    render: Yl,
    hydrate: void 0,
    createApp: Cu(Yl)
  };
}
function fl({ type: e, props: a }, t) {
  return t === "svg" && e === "foreignObject" || t === "mathml" && e === "annotation-xml" && a && a.encoding && a.encoding.includes("html") ? void 0 : t;
}
function va({ effect: e, job: a }, t) {
  t ? (e.flags |= 32, a.flags |= 4) : (e.flags &= -33, a.flags &= -5);
}
function Hu(e, a) {
  return (!e || e && !e.pendingBranch) && a && !a.persisted;
}
function Bi(e, a, t = !1) {
  const l = e.children, n = a.children;
  if (N(l) && N(n))
    for (let i = 0; i < l.length; i++) {
      const s = l[i];
      let u = n[i];
      u.shapeFlag & 1 && !u.dynamicChildren && ((u.patchFlag <= 0 || u.patchFlag === 32) && (u = n[i] = aa(n[i]), u.el = s.el), !t && u.patchFlag !== -2 && Bi(s, u)), u.type === Yt && (u.patchFlag === -1 && (u = n[i] = aa(u)), u.el = s.el), u.type === Ie && !u.el && (u.el = s.el);
    }
}
function Ku(e) {
  const a = e.slice(), t = [0];
  let l, n, i, s, u;
  const r = e.length;
  for (l = 0; l < r; l++) {
    const c = e[l];
    if (c !== 0) {
      if (n = t[t.length - 1], e[n] < c) {
        a[l] = n, t.push(l);
        continue;
      }
      for (i = 0, s = t.length - 1; i < s; )
        u = i + s >> 1, e[t[u]] < c ? i = u + 1 : s = u;
      c < e[t[i]] && (i > 0 && (a[l] = t[i - 1]), t[i] = l);
    }
  }
  for (i = t.length, s = t[i - 1]; i-- > 0; )
    t[i] = s, s = a[s];
  return t;
}
function Ni(e) {
  const a = e.subTree.component;
  if (a)
    return a.asyncDep && !a.asyncResolved ? a : Ni(a);
}
function vn(e) {
  if (e)
    for (let a = 0; a < e.length; a++)
      e[a].flags |= 8;
}
function Za(e) {
  if (e.placeholder)
    return e.placeholder;
  const a = e.component;
  if (a)
    return Za(a.subTree);
  const t = e.suspense;
  return t && t.activeBranch ? Za(t.activeBranch) : null;
}
const Hi = (e) => e.__isSuspense, ju = /* @__PURE__ */ Symbol("_deferredEnter");
function Wu(e, a) {
  a && a.pendingBranch ? N(e) ? a.effects.push(...e) : a.effects.push(e) : Js(e);
}
const z = /* @__PURE__ */ Symbol.for("v-fgt"), Yt = /* @__PURE__ */ Symbol.for("v-txt"), Ie = /* @__PURE__ */ Symbol.for("v-cmt"), dl = /* @__PURE__ */ Symbol.for("v-stc"), wa = [];
let we = null;
function L(e = !1) {
  wa.push(we = e ? null : []);
}
function Ki() {
  wa.pop(), we = wa[wa.length - 1] || null;
}
let st = 1;
function Lt(e, a = !1) {
  st += e, e < 0 && we && a && (we.hasOnce = !0);
}
function ji(e) {
  return e.dynamicChildren = st > 0 ? we || ya : null, Ki(), st > 0 && we && we.push(e), e;
}
function I(e, a, t, l, n, i) {
  return ji(
    C(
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
function ut(e, a, t, l, n) {
  return ji(
    K(
      e,
      a,
      t,
      l,
      n,
      !0
    )
  );
}
function rt(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Ba(e, a) {
  return e.type === a.type && e.key === a.key;
}
const Wi = ({ key: e }) => e ?? null, Ct = ({
  ref: e,
  ref_key: a,
  ref_for: t
}) => (typeof e == "number" && (e = "" + e), e != null ? ue(e) || /* @__PURE__ */ he(e) || W(e) ? { i: Me, r: e, k: a, f: !!t } : e : null);
function C(e, a = null, t = null, l = 0, n = null, i = e === z ? 0 : 1, s = !1, u = !1) {
  const r = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: a,
    key: a && Wi(a),
    ref: a && Ct(a),
    scopeId: xi,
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
    ctx: Me
  };
  return u ? (Rt(r, t), i & 128 && e.normalize(r)) : t && (r.shapeFlag |= ue(t) ? 8 : 16), st > 0 && // avoid a block node from tracking itself
  !s && // has current parent block
  we && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (r.patchFlag > 0 || i & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  r.patchFlag !== 32 && we.push(r), r;
}
const K = Uu;
function Uu(e, a = null, t = null, l = 0, n = null, i = !1) {
  if ((!e || e === hu) && (e = Ie), rt(e)) {
    const u = Oa(
      e,
      a,
      !0
      /* mergeRef: true */
    );
    return t && Rt(u, t), st > 0 && !i && we && (u.shapeFlag & 6 ? we[we.indexOf(e)] = u : we.push(u)), u.patchFlag = -2, u;
  }
  if (tr(e) && (e = e.__vccOpts), a) {
    a = Gu(a);
    let { class: u, style: r } = a;
    u && !ue(u) && (a.class = Ca(u)), X(r) && (/* @__PURE__ */ Kl(r) && !N(r) && (r = fe({}, r)), a.style = Wt(r));
  }
  const s = ue(e) ? 1 : Hi(e) ? 128 : Jt(e) ? 64 : X(e) ? 4 : W(e) ? 2 : 0;
  return C(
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
function Gu(e) {
  return e ? /* @__PURE__ */ Kl(e) ? fe({}, e) : Di(e) ? fe({}, e[Ji] || e) : e : null;
}
function Oa(e, a, t = !1, l = !1) {
  const { props: n, ref: i, patchFlag: s, children: u, transition: r } = e, c = a ? zu(n || {}, a) : n, f = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: c,
    key: c && Wi(c),
    ref: a && a.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      t && i ? N(i) ? i.concat(Ct(a)) : [i, Ct(a)] : Ct(a)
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
    patchFlag: a && e.type !== z ? s === -1 ? 16 : s | 16 : s,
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
    ssContent: e.ssContent && Oa(e.ssContent),
    ssFallback: e.ssFallback && Oa(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return r && l && Ja(
    f,
    r.clone(f)
  ), f;
}
function Ui(e = " ", a = 0) {
  return K(Yt, null, e, a);
}
function Da(e = "", a = !1) {
  return a ? (L(), ut(Ie, null, e)) : K(Ie, null, e);
}
function We(e) {
  return e == null || typeof e == "boolean" ? K(Ie) : N(e) ? K(
    z,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : rt(e) ? aa(e) : K(Yt, null, String(e));
}
function aa(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Oa(e);
}
function Rt(e, a) {
  let t = 0;
  const { shapeFlag: l } = e;
  if (a == null)
    a = null;
  else if (N(a))
    t = 16;
  else if (typeof a == "object")
    if (l & 65) {
      const n = a.default;
      n && (n._c && (n._d = !1), Rt(e, n()), n._c && (n._d = !0));
      return;
    } else {
      t = 32;
      const n = a._;
      !n && !Di(a) ? a._ctx = Me : n === 3 && Me && (Me.slots._ === 1 ? a._ = 1 : (a._ = 2, e.patchFlag |= 1024));
    }
  else if (W(a)) {
    if (l & 65) {
      Rt(e, { default: a });
      return;
    }
    a = { default: a, _ctx: Me }, t = 32;
  } else
    a = String(a), l & 64 ? (t = 16, a = [Ui(a)]) : t = 8;
  e.children = a, e.shapeFlag |= t;
}
function zu(...e) {
  const a = {};
  for (let t = 0; t < e.length; t++) {
    const l = e[t];
    for (const n in l)
      if (n === "class")
        a.class !== l.class && (a.class = Ca([a.class, l.class]));
      else if (n === "style")
        a.style = Wt([a.style, l.style]);
      else if (Nt(n)) {
        const i = a[n], s = l[n];
        s && i !== s && !(N(i) && i.includes(s)) ? a[n] = i ? [].concat(i, s) : s : s == null && i == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Ht(n) && (a[n] = s);
      } else n !== "" && (a[n] = l[n]);
  }
  return a;
}
function He(e, a, t, l = null) {
  $e(e, a, 7, [
    t,
    l
  ]);
}
const qu = /* @__PURE__ */ Mi();
let Gi = 0;
function Ju() {
  return Gi;
}
function Xu(e, a, t) {
  const l = e.type, n = (a ? a.appContext : e.appContext) || qu, i = {
    uid: Gi++,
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
    scope: new bs(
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
    propsOptions: Li(l, n),
    emitsOptions: Pi(l, n),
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
  return i.ctx = { _: i }, i.root = a ? a.root : i, i.emit = Mu.bind(null, i), e.ce && e.ce(i), i;
}
let ye = null;
const Yu = () => ye || Me;
let $t, ot;
{
  const e = jt(), a = (t, l) => {
    let n;
    return (n = e[t]) || (n = e[t] = []), n.push(l), (i) => {
      n.length > 1 ? n.forEach((s) => s(i)) : n[0](i);
    };
  };
  $t = a(
    "__VUE_INSTANCE_SETTERS__",
    (t) => ye = t
  ), ot = a(
    "__VUE_SSR_SETTERS__",
    (t) => ft = t
  );
}
const ct = (e) => {
  const a = ye;
  return $t(e), e.scope.on(), () => {
    e.scope.off(), $t(a);
  };
}, bn = () => {
  ye && ye.scope.off(), $t(null);
};
function zi(e) {
  return e.vnode.shapeFlag & 4;
}
let ft = !1;
function Qu(e, a = !1, t = !1) {
  a && ot(a);
  const { props: l, children: n } = e.vnode, i = zi(e);
  Du(e, l, i, a), $u(e, n, t || a);
  const s = i ? Zu(e, a) : void 0;
  return a && ot(!1), s;
}
function Zu(e, a) {
  const t = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, xu);
  const { setup: l } = t;
  if (l) {
    Je();
    const n = e.setupContext = l.length > 1 ? ar(e) : null, i = ct(e), s = dt(
      l,
      e,
      0,
      [
        e.props,
        n
      ]
    ), u = jn(s);
    if (Xe(), i(), (u || e.sp) && !Ya(e) && Si(e), u) {
      if (s.then(bn, bn), a)
        return s.then((r) => {
          ot(!0);
          try {
            yn(e, r, a);
          } finally {
            ot(!1);
          }
        }).catch((r) => {
          qt(r, e, 0, void 0, !0), e.ssrRender = (c, f) => f("<!---->");
        });
      e.asyncDep = s;
    } else
      yn(e, s);
  } else
    qi(e);
}
function yn(e, a, t) {
  W(a) ? e.type.__ssrInlineRender ? e.ssrRender = a : e.render = a : X(a) && (e.setupState = ci(a)), qi(e);
}
function qi(e, a, t) {
  const l = e.type;
  e.render || (e.render = l.render || ze);
  {
    const n = ct(e);
    Je();
    try {
      vu(e);
    } finally {
      Xe(), n();
    }
  }
}
const Ji = /* @__PURE__ */ Symbol(), er = {
  get(e, a) {
    return ge(e, "get", ""), a === Ji ? e : e[a];
  }
};
function ar(e) {
  const a = (t) => {
    e.exposed = t || {};
  };
  return {
    attrs: new Proxy(e.attrs, er),
    slots: e.slots,
    emit: e.emit,
    expose: a
  };
}
function Qt(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(ci(Bs(e.exposed)), {
    get(a, t) {
      if (t in a)
        return a[t];
      if (t in Qa)
        return Qa[t](e);
    },
    has(a, t) {
      return t in a || t in Qa;
    }
  })) : e.proxy;
}
function tr(e) {
  return W(e) && "__vccOpts" in e;
}
const se = (e, a) => /* @__PURE__ */ Ws(e, a, ft);
function lr(e, a, t) {
  try {
    Lt(-1);
    const l = arguments.length;
    return l === 2 ? X(a) && !N(a) ? rt(a) ? K(e, null, [a]) : K(e, a) : K(e, null, a) : (l > 3 ? t = Array.prototype.slice.call(arguments, 2) : l === 3 && rt(t) && (t = [t]), K(e, a, t));
  } finally {
    Lt(1);
  }
}
const nr = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let El;
const _n = typeof window < "u" && window.trustedTypes;
if (_n)
  try {
    El = /* @__PURE__ */ _n.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Xi = El ? (e) => El.createHTML(e) : (e) => e, ir = "http://www.w3.org/2000/svg", sr = "http://www.w3.org/1998/Math/MathML", ea = typeof document < "u" ? document : null, Sn = ea && /* @__PURE__ */ ea.createElement("template"), ur = {
  insert: (e, a, t) => {
    a.insertBefore(e, t || null);
  },
  remove: (e) => {
    const a = e.parentNode;
    a && a.removeChild(e);
  },
  createElement: (e, a, t, l) => {
    const n = a === "svg" ? ea.createElementNS(ir, e) : a === "mathml" ? ea.createElementNS(sr, e) : t ? ea.createElement(e, { is: t }) : ea.createElement(e);
    return e === "select" && l && l.multiple != null && n.setAttribute("multiple", l.multiple), n;
  },
  createText: (e) => ea.createTextNode(e),
  createComment: (e) => ea.createComment(e),
  setText: (e, a) => {
    e.nodeValue = a;
  },
  setElementText: (e, a) => {
    e.textContent = a;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => ea.querySelector(e),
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
      Sn.innerHTML = Xi(
        l === "svg" ? `<svg>${e}</svg>` : l === "mathml" ? `<math>${e}</math>` : e
      );
      const u = Sn.content;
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
}, rr = /* @__PURE__ */ Symbol("_vtc");
function or(e, a, t) {
  const l = e[rr];
  l && (a = (a ? [a, ...l] : [...l]).join(" ")), a == null ? e.removeAttribute("class") : t ? e.setAttribute("class", a) : e.className = a;
}
const wn = /* @__PURE__ */ Symbol("_vod"), fr = /* @__PURE__ */ Symbol("_vsh"), dr = /* @__PURE__ */ Symbol(""), cr = /(?:^|;)\s*display\s*:/;
function mr(e, a, t) {
  const l = e.style, n = ue(t);
  let i = !1;
  if (t && !n) {
    if (a)
      if (ue(a))
        for (const s of a.split(";")) {
          const u = s.slice(0, s.indexOf(":")).trim();
          t[u] == null && Wa(l, u, "");
        }
      else
        for (const s in a)
          t[s] == null && Wa(l, s, "");
    for (const s in t) {
      s === "display" && (i = !0);
      const u = t[s];
      u != null ? pr(
        e,
        s,
        !ue(a) && a ? a[s] : void 0,
        u
      ) || Wa(l, s, u) : Wa(l, s, "");
    }
  } else if (n) {
    if (a !== t) {
      const s = l[dr];
      s && (t += ";" + s), l.cssText = t, i = cr.test(t);
    }
  } else a && e.removeAttribute("style");
  wn in e && ((!n || a !== t) && (e[wn] = i ? l.display : ""), e[fr] && (l.display = "none"));
}
const vt = /\s*!important$/;
function Wa(e, a, t) {
  if (N(t))
    t.forEach((l) => Wa(e, a, l));
  else if (t == null && (t = ""), a.startsWith("--"))
    vt.test(t) ? e.setProperty(a, t.replace(vt, ""), "important") : e.setProperty(a, t);
  else {
    const l = Vr(e, a);
    vt.test(t) ? e.setProperty(
      ca(l),
      t.replace(vt, ""),
      "important"
    ) : e[l] = t;
  }
}
const Cn = ["Webkit", "Moz", "ms"], cl = {};
function Vr(e, a) {
  const t = cl[a];
  if (t)
    return t;
  let l = Le(a);
  if (l !== "filter" && l in e)
    return cl[a] = l;
  l = Gn(l);
  for (let n = 0; n < Cn.length; n++) {
    const i = Cn[n] + l;
    if (i in e)
      return cl[a] = i;
  }
  return a;
}
function pr(e, a, t, l) {
  return e.tagName === "TEXTAREA" && (a === "width" || a === "height") && ue(l) && t === l;
}
const An = "http://www.w3.org/1999/xlink";
function Mn(e, a, t, l, n, i = hs(a)) {
  l && a.startsWith("xlink:") ? t == null ? e.removeAttributeNS(An, a.slice(6, a.length)) : e.setAttributeNS(An, a, t) : t == null || i && !qn(t) ? e.removeAttribute(a) : e.setAttribute(
    a,
    i ? "" : qe(t) ? String(t) : t
  );
}
function Pn(e, a, t, l, n) {
  if (a === "innerHTML" || a === "textContent") {
    t != null && (e[a] = a === "innerHTML" ? Xi(t) : t);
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
    u === "boolean" ? t = qn(t) : t == null && u === "string" ? (t = "", s = !0) : u === "number" && (t = 0, s = !0);
  }
  try {
    e[a] = t;
  } catch {
  }
  s && e.removeAttribute(n || a);
}
function Ea(e, a, t, l) {
  e.addEventListener(a, t, l);
}
function gr(e, a, t, l) {
  e.removeEventListener(a, t, l);
}
const kn = /* @__PURE__ */ Symbol("_vei");
function hr(e, a, t, l, n = null) {
  const i = e[kn] || (e[kn] = {}), s = i[a];
  if (l && s)
    s.value = l;
  else {
    const [u, r] = br(a);
    if (l) {
      const c = i[a] = Sr(
        l,
        n
      );
      Ea(e, u, c, r);
    } else s && (gr(e, u, s, r), i[a] = void 0);
  }
}
const xr = /(Once|Passive|Capture)$/, vr = /^on:?(?:Once|Passive|Capture)$/;
function br(e) {
  let a, t;
  for (; (t = e.match(xr)) && !vr.test(e); )
    a || (a = {}), e = e.slice(0, e.length - t[1].length), a[t[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : ca(e.slice(2)), a];
}
let ml = 0;
const yr = /* @__PURE__ */ Promise.resolve(), _r = () => ml || (yr.then(() => ml = 0), ml = Date.now());
function Sr(e, a) {
  const t = (l) => {
    if (!l._vts)
      l._vts = Date.now();
    else if (l._vts <= t.attached)
      return;
    const n = t.value;
    if (N(n)) {
      const i = l.stopImmediatePropagation;
      l.stopImmediatePropagation = () => {
        i.call(l), l._stopped = !0;
      };
      const s = n.slice(), u = [l];
      for (let r = 0; r < s.length && !l._stopped; r++) {
        const c = s[r];
        c && $e(
          c,
          a,
          5,
          u
        );
      }
    } else
      $e(
        n,
        a,
        5,
        [l]
      );
  };
  return t.value = e, t.attached = _r(), t;
}
const En = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, wr = (e, a, t, l, n, i) => {
  const s = n === "svg";
  a === "class" ? or(e, l, s) : a === "style" ? mr(e, t, l) : Nt(a) ? Ht(a) || hr(e, a, t, l, i) : (a[0] === "." ? (a = a.slice(1), !0) : a[0] === "^" ? (a = a.slice(1), !1) : Cr(e, a, l, s)) ? (Pn(e, a, l), !e.tagName.includes("-") && (a === "value" || a === "checked" || a === "selected") && Mn(e, a, l, s, i, a !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Ar(e, a) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(a) || !ue(l))) ? Pn(e, Le(a), l, i, a) : (a === "true-value" ? e._trueValue = l : a === "false-value" && (e._falseValue = l), Mn(e, a, l, s));
};
function Cr(e, a, t, l) {
  if (l)
    return !!(a === "innerHTML" || a === "textContent" || a in e && En(a) && W(t));
  if (a === "spellcheck" || a === "draggable" || a === "translate" || a === "autocorrect" || a === "sandbox" && e.tagName === "IFRAME" || a === "form" || a === "list" && e.tagName === "INPUT" || a === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (a === "width" || a === "height") {
    const n = e.tagName;
    if (n === "IMG" || n === "VIDEO" || n === "CANVAS" || n === "SOURCE")
      return !1;
  }
  return En(a) && ue(t) ? !1 : a in e;
}
function Ar(e, a) {
  const t = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!t)
    return !1;
  const l = Le(a);
  return Array.isArray(t) ? t.some((n) => Le(n) === l) : Object.keys(t).some((n) => Le(n) === l);
}
const Fn = (e) => {
  const a = e.props["onUpdate:modelValue"] || !1;
  return N(a) ? (t) => wt(a, t) : a;
};
function Mr(e) {
  e.target.composing = !0;
}
function On(e) {
  const a = e.target;
  a.composing && (a.composing = !1, a.dispatchEvent(new Event("input")));
}
const bt = /* @__PURE__ */ Symbol("_assign"), yt = /* @__PURE__ */ Symbol("_initialValue");
function Vl(e, a, t) {
  return a && (e = e.trim()), t && (e = Ll(e)), e;
}
const Yi = {
  created(e, { modifiers: { lazy: a, trim: t, number: l } }, n) {
    e.parentNode && (e.type === "text" ? e[yt] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[yt] = e.defaultValue.replace(/\r\n?/g, `
`))), e[bt] = Fn(n);
    const i = l || n.props && n.props.type === "number";
    Ea(e, a ? "change" : "input", (s) => {
      s.target.composing || e[bt](Vl(e.value, t, i));
    }), (t || i) && Ea(e, "change", () => {
      e.value = Vl(e.value, t, i);
    }), a || (Ea(e, "compositionstart", Mr), Ea(e, "compositionend", On), Ea(e, "change", On));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: a, modifiers: { trim: t, number: l } }) {
    const n = a ?? "", i = e[yt];
    delete e[yt], i !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== i ? e[bt](Vl(e.value, t, l)) : e.value = n;
  },
  beforeUpdate(e, { value: a, oldValue: t, modifiers: { lazy: l, trim: n, number: i } }, s) {
    if (e[bt] = Fn(s), e.composing) return;
    const u = (i || e.type === "number") && !/^0\d/.test(e.value) ? Ll(e.value) : e.value, r = a ?? "";
    if (u === r)
      return;
    const c = e.getRootNode();
    (c instanceof Document || c instanceof ShadowRoot) && c.activeElement === e && e.type !== "range" && (l && a === t || n && e.value.trim() === r) || (e.value = r);
  }
}, Pr = ["ctrl", "shift", "alt", "meta"], kr = {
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
  exact: (e, a) => Pr.some((t) => e[`${t}Key`] && !a.includes(t))
}, et = (e, a) => {
  if (!e) return e;
  const t = e._withMods || (e._withMods = {}), l = a.join(".");
  return t[l] || (t[l] = ((n, ...i) => {
    for (let s = 0; s < a.length; s++) {
      const u = kr[a[s]];
      if (u && u(n, a)) return;
    }
    return e(n, ...i);
  }));
}, Er = {
  esc: "escape",
  space: " ",
  up: "arrow-up",
  left: "arrow-left",
  right: "arrow-right",
  down: "arrow-down",
  delete: "backspace"
}, It = (e, a) => {
  const t = e._withKeys || (e._withKeys = {}), l = a.join(".");
  return t[l] || (t[l] = ((n) => {
    if (!("key" in n))
      return;
    const i = ca(n.key);
    if (a.some(
      (s) => s === i || Er[s] === i
    ))
      return e(n);
  }));
}, Fr = /* @__PURE__ */ fe({ patchProp: wr }, ur);
let Dn;
function Or() {
  return Dn || (Dn = Bu(Fr));
}
const Dr = ((...e) => {
  const a = Or().createApp(...e), { mount: t } = a;
  return a.mount = (l) => {
    const n = Lr(l);
    if (!n) return;
    const i = a._component;
    !W(i) && !i.render && !i.template && (i.template = n.innerHTML), n.nodeType === 1 && (n.textContent = "");
    const s = t(n, !1, Tr(n));
    return n instanceof Element && (n.removeAttribute("v-cloak"), n.setAttribute("data-v-app", "")), s;
  }, a;
});
function Tr(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Lr(e) {
  return ue(e) ? document.querySelector(e) : e;
}
const Rr = ':host{--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--accent-ink: #1a1203;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;--sans: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;--mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;display:block;color:var(--fg);font:11px/1.35 var(--sans)}@media(prefers-color-scheme:dark){:host{--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--accent-ink: #1a1203;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}}:host([theme="light"]){--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;color-scheme:light}:host([theme="dark"]){--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}*{box-sizing:border-box}button,select,input{font:inherit;color:inherit}.lbl{font-size:10px;color:var(--muted);letter-spacing:.02em}:focus-visible{outline:2px solid var(--mod);outline-offset:1px}.scroller{overflow-x:auto}.device{background:var(--device);border:1px solid var(--line);border-radius:4px;overflow:hidden;min-width:1160px}.titlebar{display:flex;align-items:center;gap:10px;padding:5px 10px;background:var(--panel);border-bottom:1px solid var(--line)}.titlebar h1{font-size:12px;font-weight:700;margin:0;letter-spacing:.02em}.titlebar .sp{flex:1}.pill{border:1px solid var(--line);background:var(--inset);border-radius:3px;padding:2px 7px;cursor:pointer}.pill:disabled{opacity:.4;cursor:default}.pill[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}.onoff{width:10px;height:10px;border-radius:50%;background:var(--accent);display:inline-block}.voicedots{display:inline-flex;gap:3px}.voicedots i{width:6px;height:6px;border-radius:1px;background:var(--inset);border:1px solid var(--line)}.voicedots i.on{background:var(--accent);border-color:var(--accent)}.editor{display:grid;grid-template-columns:310px 210px minmax(0,1fr);gap:1px;background:var(--line)}.sec{background:var(--device);padding:10px 12px;display:flex;flex-direction:column;gap:10px;min-width:0}.sec h2{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin:0;font-weight:600;display:flex;justify-content:space-between;gap:8px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}.row.spread{justify-content:space-between}.banks{display:flex;flex-direction:column;gap:4px}.bank{display:grid;grid-template-columns:62px repeat(8,minmax(0,1fr));gap:2px;align-items:center}.bank .bl{font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}.eb{height:22px;border:1px solid var(--line);background:var(--inset);border-radius:2px;cursor:pointer;font-family:var(--mono);font-size:10px;padding:0}.eb:hover{border-color:var(--muted)}.eb[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:600}.engname{background:var(--inset);border-radius:3px;padding:6px 8px}.engname b{font-size:13px}.knob{display:flex;flex-direction:column;align-items:center;gap:2px;width:62px;-webkit-user-select:none;user-select:none}.knob .dial{cursor:ns-resize;touch-action:none;border-radius:50%}.knob .dial:focus-visible{outline-offset:-2px}.knob .kval{cursor:text}.knob .kedit{width:64px;border:1px solid var(--mod);color:var(--fg);outline:none;-webkit-user-select:text;user-select:text}.knob.big{width:86px}.knob svg{display:block;overflow:visible}.knob .kname{font-size:10px;font-weight:600;text-align:center}.knob .ksub{font-size:9px;color:var(--muted);text-align:center;min-height:2.4em;line-height:1.2}.knob .kval{font-family:var(--mono);font-size:10px;background:var(--inset);border-radius:2px;padding:0 4px;min-width:40px;text-align:center;white-space:nowrap}.trk{fill:none;stroke:var(--knob-track);stroke-linecap:round}.val{fill:none;stroke:var(--accent);stroke-linecap:round}.modarc{fill:none;stroke:var(--mod);stroke-linecap:round;opacity:.85}.cap{fill:var(--panel);stroke:var(--line)}.ptr{stroke:var(--fg);stroke-width:2;stroke-linecap:round}.seg{display:inline-flex;border:1px solid var(--line);border-radius:3px;overflow:hidden}.seg button{border:0;background:var(--inset);padding:3px 7px;cursor:pointer;border-right:1px solid var(--line)}.seg button:last-child{border-right:0}.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);font-weight:600}.field{display:flex;flex-direction:column;gap:3px;align-items:flex-start}.stepper{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:3px;background:var(--inset)}.stepper button{border:0;background:transparent;width:20px;cursor:pointer}.stepper button:disabled{opacity:.35;cursor:default}.stepper span{min-width:34px;text-align:center;font-family:var(--mono)}.tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:-2px 0 0}.tabs button{border:1px solid var(--line);border-bottom:0;background:var(--inset);padding:4px 10px;border-radius:3px 3px 0 0;cursor:pointer;font-weight:600}.tabs button[aria-selected=true]{background:var(--panel);color:var(--fg);box-shadow:inset 0 2px 0 var(--accent)}.tabbody{background:var(--panel);border:1px solid var(--line);border-top:0;padding:10px;border-radius:0 0 3px 3px;min-width:0}.mxwrap{overflow-x:auto}table.mx{border-collapse:separate;border-spacing:2px}.mx th{font-weight:600;font-size:10px;padding:2px 4px;white-space:nowrap}.mx thead th{color:var(--muted);text-align:center}.mx thead th.grp{font-size:9px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid var(--line)}.mx tbody th{text-align:left;min-width:96px}.mx tbody th .sub{display:block;font-weight:400;font-size:9px;color:var(--muted)}.cell{width:44px;height:22px;background:var(--inset);border-radius:2px;position:relative;cursor:ns-resize;touch-action:none;-webkit-user-select:none;user-select:none;font-family:var(--mono);font-size:9.5px;text-align:center;line-height:22px;overflow:hidden}.cell .f{position:absolute;top:3px;bottom:3px;border-radius:1px}.cell .f.p{left:50%;background:var(--mod)}.cell .f.n{right:50%;background:var(--neg)}.cell .t{position:relative;color:var(--fg)}.cell.zero .t{color:transparent}.cell:hover,.cell.dragging{outline:1px solid var(--muted)}.cell .cedit{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;border:1px solid var(--mod);background:var(--panel);color:var(--fg);font:inherit;text-align:center;padding:0;outline:none}.cell.on .t{font-weight:600}.mxfoot{display:flex;gap:14px;align-items:flex-start;margin-top:10px}.modgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:8px}.mcard{background:var(--device);border:1px solid var(--line);border-radius:3px;padding:8px;display:flex;flex-direction:column;gap:6px}.mcard header{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:700;font-size:11px}.mcard header .row{gap:4px;align-items:center}.mcard svg.plot{width:100%;height:64px;background:var(--inset);border-radius:2px;display:block}.plot .curve{fill:none;stroke:var(--mod);stroke-width:1.6}.plot .area{fill:var(--mod);opacity:.15}.plot .mid{stroke:var(--line);stroke-dasharray:2 3}.mcard .row{gap:2px;justify-content:space-between;flex-wrap:nowrap}.mcard .knob{width:48px}select{background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:2px 4px}.num{width:52px;background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:1px 4px;font-family:var(--mono)}.internals{display:flex;flex-direction:column;gap:12px}.slots{display:flex;gap:10px;flex-wrap:wrap}.slot{display:inline-flex;align-items:center;gap:4px}.slotname,.badge{font-family:var(--mono);font-size:10px;font-weight:700;color:var(--accent-ink);background:var(--mod);border-radius:2px;padding:0 4px}.igrid{display:grid;grid-template-columns:repeat(6,74px);gap:12px 8px}.icell{position:relative;display:flex;justify-content:center}.icell .badge{position:absolute;top:0;right:2px}.icell .knob .kname{min-height:2.6em;line-height:1.25}', $r = /* @__PURE__ */ JSON.parse(`[{"id":0,"flags":1,"minValue":0,"maxValue":23,"defaultValue":8,"name":"Engine"},{"id":1,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Harmonics"},{"id":2,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Timbre"},{"id":3,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Morph"},{"id":4,"flags":3,"minValue":-48,"maxValue":48,"defaultValue":0,"name":"Coarse"},{"id":5,"flags":2,"minValue":-100,"maxValue":100,"defaultValue":0,"name":"Fine"},{"id":6,"flags":2,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Out/Aux"},{"id":7,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.8,"name":"Level"},{"id":8,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Note Mode"},{"id":9,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"LPG Mode"},{"id":10,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LPG Colour"},{"id":11,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LPG Decay"},{"id":12,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Accent"},{"id":13,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Voice Mode"},{"id":14,"flags":1,"minValue":1,"maxValue":16,"defaultValue":8,"name":"Voices"},{"id":15,"flags":0,"minValue":0,"maxValue":2000,"defaultValue":0,"name":"Glide"},{"id":16,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Time"},{"id":17,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Mod Amount"},{"id":18,"flags":1,"minValue":0,"maxValue":96,"defaultValue":48,"name":"Bend Range"},{"id":19,"flags":0,"minValue":20,"maxValue":300,"defaultValue":120,"name":"Tempo"},{"id":20,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"MIDI Mode"},{"id":100,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":2,"name":"Amp Attack"},{"id":101,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":300,"name":"Amp Decay"},{"id":102,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Amp Sustain"},{"id":103,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":200,"name":"Amp Release"},{"id":104,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp Attack Slope"},{"id":105,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Amp Decay Slope"},{"id":106,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Amp Release Slope"},{"id":107,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Amp Loop"},{"id":116,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":0,"name":"Env 2 Attack"},{"id":117,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":90,"name":"Env 2 Decay"},{"id":118,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Env 2 Sustain"},{"id":119,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":60,"name":"Env 2 Release"},{"id":120,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 Attack Slope"},{"id":121,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 2 Decay Slope"},{"id":122,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 2 Release Slope"},{"id":123,"flags":1,"minValue":0,"maxValue":2,"defaultValue":1,"name":"Env 2 Loop"},{"id":132,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":5,"name":"Env 3 Attack"},{"id":133,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":600,"name":"Env 3 Decay"},{"id":134,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.3,"name":"Env 3 Sustain"},{"id":135,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":400,"name":"Env 3 Release"},{"id":136,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 Attack Slope"},{"id":137,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 3 Decay Slope"},{"id":138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 3 Release Slope"},{"id":139,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Env 3 Loop"},{"id":200,"flags":1,"minValue":0,"maxValue":4,"defaultValue":0,"name":"LFO 1 Shape"},{"id":201,"flags":0,"minValue":0.01,"maxValue":40,"defaultValue":2.2,"name":"LFO 1 Rate"},{"id":202,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 1 Sync"},{"id":203,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 1 Amount"},{"id":204,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LFO 1 Shape Amount"},{"id":205,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 1 Phase"},{"id":206,"flags":0,"minValue":0,"maxValue":5000,"defaultValue":0,"name":"LFO 1 Fade In"},{"id":207,"flags":1,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 1 Retrigger"},{"id":208,"flags":1,"minValue":0,"maxValue":10,"defaultValue":6,"name":"LFO 1 Division"},{"id":216,"flags":1,"minValue":0,"maxValue":4,"defaultValue":4,"name":"LFO 2 Shape"},{"id":217,"flags":0,"minValue":0.01,"maxValue":40,"defaultValue":7,"name":"LFO 2 Rate"},{"id":218,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 2 Sync"},{"id":219,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 2 Amount"},{"id":220,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LFO 2 Shape Amount"},{"id":221,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 2 Phase"},{"id":222,"flags":0,"minValue":0,"maxValue":5000,"defaultValue":0,"name":"LFO 2 Fade In"},{"id":223,"flags":1,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 2 Retrigger"},{"id":224,"flags":1,"minValue":0,"maxValue":10,"defaultValue":6,"name":"LFO 2 Division"},{"id":1000,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Pitch"},{"id":1001,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Pitch"},{"id":1002,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Pitch"},{"id":1003,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Pitch"},{"id":1004,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Pitch"},{"id":1005,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Pitch"},{"id":1006,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Pitch"},{"id":1007,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Pitch"},{"id":1008,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Pitch"},{"id":1009,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Pitch"},{"id":1010,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Pitch"},{"id":1011,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Pitch"},{"id":1016,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Harmonics"},{"id":1017,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Harmonics"},{"id":1018,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Harmonics"},{"id":1019,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Harmonics"},{"id":1020,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Harmonics"},{"id":1021,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Harmonics"},{"id":1022,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Harmonics"},{"id":1023,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Harmonics"},{"id":1024,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Harmonics"},{"id":1025,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Harmonics"},{"id":1026,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Harmonics"},{"id":1027,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Harmonics"},{"id":1032,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Timbre"},{"id":1033,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Timbre"},{"id":1034,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Timbre"},{"id":1035,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Timbre"},{"id":1036,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Timbre"},{"id":1037,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Timbre"},{"id":1038,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Timbre"},{"id":1039,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Timbre"},{"id":1040,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Timbre"},{"id":1041,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Timbre"},{"id":1042,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Timbre"},{"id":1043,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Timbre"},{"id":1048,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Morph"},{"id":1049,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Morph"},{"id":1050,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Morph"},{"id":1051,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Morph"},{"id":1052,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Morph"},{"id":1053,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Morph"},{"id":1054,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Morph"},{"id":1055,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Morph"},{"id":1056,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Morph"},{"id":1057,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Morph"},{"id":1058,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Morph"},{"id":1059,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Morph"},{"id":1064,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Level"},{"id":1065,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Level"},{"id":1066,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Level"},{"id":1067,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Level"},{"id":1068,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Level"},{"id":1069,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Level"},{"id":1070,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Level"},{"id":1071,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Level"},{"id":1072,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Level"},{"id":1073,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Level"},{"id":1074,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Level"},{"id":1075,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Level"},{"id":1080,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Out/Aux"},{"id":1081,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Out/Aux"},{"id":1082,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Out/Aux"},{"id":1083,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Out/Aux"},{"id":1084,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Out/Aux"},{"id":1085,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Out/Aux"},{"id":1086,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Out/Aux"},{"id":1087,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Out/Aux"},{"id":1088,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Out/Aux"},{"id":1089,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Out/Aux"},{"id":1090,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Out/Aux"},{"id":1091,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Out/Aux"},{"id":1096,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Accent"},{"id":1097,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Accent"},{"id":1098,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Accent"},{"id":1099,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Accent"},{"id":1100,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Accent"},{"id":1101,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":1,"name":"Velocity > Accent"},{"id":1102,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Accent"},{"id":1103,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Accent"},{"id":1104,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Accent"},{"id":1105,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Accent"},{"id":1106,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Accent"},{"id":1107,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Accent"},{"id":1112,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > LPG Colour"},{"id":1113,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > LPG Colour"},{"id":1114,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > LPG Colour"},{"id":1115,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > LPG Colour"},{"id":1116,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > LPG Colour"},{"id":1117,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > LPG Colour"},{"id":1118,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > LPG Colour"},{"id":1119,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > LPG Colour"},{"id":1120,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > LPG Colour"},{"id":1121,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > LPG Colour"},{"id":1122,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > LPG Colour"},{"id":1123,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > LPG Colour"},{"id":1128,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > LPG Decay"},{"id":1129,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > LPG Decay"},{"id":1130,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > LPG Decay"},{"id":1131,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > LPG Decay"},{"id":1132,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > LPG Decay"},{"id":1133,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > LPG Decay"},{"id":1134,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > LPG Decay"},{"id":1135,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > LPG Decay"},{"id":1136,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > LPG Decay"},{"id":1137,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > LPG Decay"},{"id":1138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > LPG Decay"},{"id":1139,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > LPG Decay"},{"id":1144,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal A"},{"id":1145,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal A"},{"id":1146,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal A"},{"id":1147,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal A"},{"id":1148,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal A"},{"id":1149,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal A"},{"id":1150,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal A"},{"id":1151,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal A"},{"id":1152,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal A"},{"id":1153,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal A"},{"id":1154,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal A"},{"id":1155,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal A"},{"id":1160,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal B"},{"id":1161,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal B"},{"id":1162,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal B"},{"id":1163,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal B"},{"id":1164,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal B"},{"id":1165,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal B"},{"id":1166,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal B"},{"id":1167,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal B"},{"id":1168,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal B"},{"id":1169,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal B"},{"id":1170,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal B"},{"id":1171,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal B"},{"id":1176,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal C"},{"id":1177,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal C"},{"id":1178,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal C"},{"id":1179,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal C"},{"id":1180,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal C"},{"id":1181,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal C"},{"id":1182,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal C"},{"id":1183,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal C"},{"id":1184,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal C"},{"id":1185,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal C"},{"id":1186,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal C"},{"id":1187,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal C"},{"id":1192,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal D"},{"id":1193,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal D"},{"id":1194,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal D"},{"id":1195,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal D"},{"id":1196,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal D"},{"id":1197,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal D"},{"id":1198,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal D"},{"id":1199,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal D"},{"id":1200,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal D"},{"id":1201,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal D"},{"id":1202,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal D"},{"id":1203,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal D"},{"id":2000,"flags":0,"minValue":24,"maxValue":150,"defaultValue":120,"name":"Cutoff Span (st)"},{"id":2001,"flags":4,"minValue":4,"maxValue":200,"defaultValue":48,"name":"Max Resonance"},{"id":2002,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Drive (x)"},{"id":2003,"flags":4,"minValue":0.25,"maxValue":1,"defaultValue":0.5009999871253967,"name":"Sub Ratio (x)"},{"id":2004,"flags":4,"minValue":1000,"maxValue":18000,"defaultValue":12000,"name":"Max Cutoff (Hz)"},{"id":2005,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.125,"name":"Res Dead Zone"},{"id":2006,"flags":0,"minValue":0,"maxValue":0.20000000298023224,"defaultValue":0.02500000037252903,"name":"Stage 2 Q"},{"id":2007,"flags":0,"minValue":0,"maxValue":0.44999998807907104,"defaultValue":0.30000001192092896,"name":"Sub Onset"},{"id":2008,"flags":0,"minValue":0.5,"maxValue":0.9950000047683716,"defaultValue":0.9800000190734863,"name":"Max Pulse Width"},{"id":2009,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.4000000059604645,"name":"4-Pole Range"},{"id":2012,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2013,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2014,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2015,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2016,"flags":4,"minValue":1,"maxValue":24,"defaultValue":8,"name":"Max Index"},{"id":2017,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Mod Shape"},{"id":2018,"flags":0,"minValue":-0.49000000953674316,"maxValue":0.49000000953674316,"defaultValue":0.49000000953674316,"name":"Skew Range"},{"id":2019,"flags":0,"minValue":-12,"maxValue":12,"defaultValue":0,"name":"Mod Detune (st)"},{"id":2020,"flags":0,"minValue":1,"maxValue":3,"defaultValue":2,"name":"Index Curve"},{"id":2021,"flags":0,"minValue":0,"maxValue":4,"defaultValue":3.799999952316284,"name":"HF Taming"},{"id":2028,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2029,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2030,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2031,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2032,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2033,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2034,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2035,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2036,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2037,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2038,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2039,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2040,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2044,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2045,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2046,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2047,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2048,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2049,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2050,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2051,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2052,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2053,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2054,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2055,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2056,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2060,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2061,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2062,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2063,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2064,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2065,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2066,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2067,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2068,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2069,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2070,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2071,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2072,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2076,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2077,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2078,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2079,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2080,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Terrain Warp (x)"},{"id":2081,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Terrain Softness (x)"},{"id":2082,"flags":0,"minValue":0,"maxValue":2,"defaultValue":1.899999976158142,"name":"Offset Span"},{"id":2083,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.5,"name":"Aux PM Depth"},{"id":2084,"flags":0,"minValue":0,"maxValue":0.5,"defaultValue":0.10000000149011612,"name":"Min Radius"},{"id":2085,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.8999999761581421,"name":"Radius Span"},{"id":2086,"flags":0,"minValue":0,"maxValue":32,"defaultValue":8,"name":"HF Damping"},{"id":2092,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2093,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2094,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2095,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2096,"flags":4,"minValue":0.5,"maxValue":8,"defaultValue":2.200000047683716,"name":"Cutoff Offset (x)"},{"id":2097,"flags":4,"minValue":1,"maxValue":6,"defaultValue":1,"name":"Resonance"},{"id":2098,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Chorus Rate (x)"},{"id":2099,"flags":0,"minValue":0,"maxValue":1.399999976158142,"defaultValue":1,"name":"Chorus Depth (x)"},{"id":2100,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Saw 1' Level"},{"id":2101,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":1.5,"name":"Stereo Cutoff (x)"},{"id":2102,"flags":0,"minValue":0,"maxValue":0.6600000262260437,"defaultValue":0.33000001311302185,"name":"Crossfeed"},{"id":2103,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Chorus Floor"},{"id":2104,"flags":0,"minValue":36,"maxValue":126,"defaultValue":120,"name":"Cutoff Span (st)"},{"id":2105,"flags":4,"minValue":0.004999999888241291,"maxValue":1,"defaultValue":0.10000000149011612,"name":"Morph Response"},{"id":2108,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2109,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2110,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2111,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2112,"flags":0,"minValue":0.10000000149011612,"maxValue":0.8999999761581421,"defaultValue":0.5,"name":"Pulse Width"},{"id":2113,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"Sync Sweep"},{"id":2114,"flags":0,"minValue":0.10000000149011612,"maxValue":0.8999999761581421,"defaultValue":0.5099999904632568,"name":"PWM Low Ratio (x)"},{"id":2115,"flags":1,"minValue":2,"maxValue":8,"defaultValue":5,"name":"Bass Bits"},{"id":2116,"flags":1,"minValue":-3,"maxValue":1,"defaultValue":-1,"name":"Bass Octave (oct)"},{"id":2117,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":-1,"name":"Odd Voice Sign"},{"id":2124,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2125,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2126,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2127,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2128,"flags":0,"minValue":12,"maxValue":72,"defaultValue":48,"name":"Sync Range (st)"},{"id":2129,"flags":0,"minValue":-30,"maxValue":30,"defaultValue":1,"name":"Detune Beat (ct)"},{"id":2130,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.20000000298023224,"name":"Notch Depth"},{"id":2131,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.30000001192092896,"name":"Square Level"},{"id":2132,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Saw Level"},{"id":2133,"flags":4,"minValue":0.004999999888241291,"maxValue":0.5,"defaultValue":0.004999999888241291,"name":"Min Pulse Width"},{"id":2134,"flags":0,"minValue":0.800000011920929,"maxValue":1.5,"defaultValue":1.100000023841858,"name":"Saw PW Scale (x)"},{"id":2135,"flags":0,"minValue":0.20000000298023224,"maxValue":0.949999988079071,"defaultValue":0.5,"name":"Sync Onset"},{"id":2136,"flags":4,"minValue":1,"maxValue":32,"defaultValue":8,"name":"Square Fade (x)"},{"id":2137,"flags":0,"minValue":0.30000001192092896,"maxValue":0.949999988079071,"defaultValue":0.6600000262260437,"name":"Aux PW Onset"},{"id":2138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":1,"name":"Aux Difference"},{"id":2140,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2141,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2142,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2143,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2144,"flags":0,"minValue":0.05000000074505806,"maxValue":0.6000000238418579,"defaultValue":0.46000000834465027,"name":"Fold Range"},{"id":2145,"flags":0,"minValue":0.30000001192092896,"maxValue":0.699999988079071,"defaultValue":0.5,"name":"Fold Bias"},{"id":2146,"flags":0,"minValue":-0.44999998807907104,"maxValue":0.44999998807907104,"defaultValue":0.44999998807907104,"name":"Skew Range"},{"id":2147,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Aux Fold"},{"id":2148,"flags":0,"minValue":0,"maxValue":0.20000000298023224,"defaultValue":0.029999999329447746,"name":"Fold Floor"},{"id":2149,"flags":0,"minValue":0.05000000074505806,"maxValue":0.949999988079071,"defaultValue":0.5,"name":"Aux Skew"},{"id":2156,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2157,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2158,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2159,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2160,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":2,"name":"Max Index"},{"id":2161,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Feedback Depth"},{"id":2162,"flags":0,"minValue":-12,"maxValue":12,"defaultValue":0,"name":"Ratio Detune (st)"},{"id":2163,"flags":1,"minValue":0,"maxValue":3,"defaultValue":1,"name":"Sub Octave"},{"id":2164,"flags":0,"minValue":0,"maxValue":0.8999999761581421,"defaultValue":0.5,"name":"Chaos Depth"},{"id":2165,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.05000000074505806,"name":"Feedback Tone"},{"id":2166,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Sub PM Depth"},{"id":2167,"flags":0,"minValue":1,"maxValue":3,"defaultValue":2,"name":"Index Curve"},{"id":2172,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2173,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2174,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2175,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2176,"flags":0,"minValue":24,"maxValue":96,"defaultValue":84,"name":"Formant Span (st)"},{"id":2177,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Formant Spread (st)"},{"id":2178,"flags":0,"minValue":24,"maxValue":120,"defaultValue":96,"name":"Z Span (st)"},{"id":2179,"flags":4,"minValue":2,"maxValue":60,"defaultValue":15,"name":"Window Squeeze (x)"},{"id":2180,"flags":4,"minValue":2,"maxValue":60,"defaultValue":14.5,"name":"Window Stretch (x)"},{"id":2181,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1,"name":"Carrier Bleed (x)"},{"id":2182,"flags":0,"minValue":0,"maxValue":60,"defaultValue":24,"name":"Formant Base (st)"},{"id":2183,"flags":0,"minValue":0,"maxValue":2,"defaultValue":1,"name":"Formant 2 Level (x)"},{"id":2184,"flags":0,"minValue":0,"maxValue":96,"defaultValue":24,"name":"Shape Taming (x)"},{"id":2185,"flags":4,"minValue":0.05000000074505806,"maxValue":1,"defaultValue":0.30000001192092896,"name":"Low Cut (x)"},{"id":2188,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2189,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2190,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2191,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2192,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Bump Density"},{"id":2193,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":2,"name":"Max Slope"},{"id":2194,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Bump Phase"},{"id":2195,"flags":1,"minValue":4,"maxValue":24,"defaultValue":24,"name":"Partials"},{"id":2196,"flags":4,"minValue":0.0010000000474974513,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Min Slope"},{"id":2197,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.6000000238418579,"name":"Bump Narrowing"},{"id":2198,"flags":1,"minValue":0,"maxValue":4,"defaultValue":2,"name":"Peak Contrast"},{"id":2199,"flags":4,"minValue":0.00019999999494757503,"maxValue":1,"defaultValue":0.0010000000474974513,"name":"Spectral Rate"},{"id":2204,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2205,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2206,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2207,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2208,"flags":0,"minValue":0,"maxValue":7,"defaultValue":3,"name":"Step Zone"},{"id":2209,"flags":4,"minValue":1,"maxValue":64,"defaultValue":16,"name":"Step Sharpness (x)"},{"id":2210,"flags":4,"minValue":0.05000000074505806,"maxValue":8,"defaultValue":1,"name":"Tone (x)"},{"id":2211,"flags":1,"minValue":1,"maxValue":10,"defaultValue":5,"name":"Aux Bits"},{"id":2212,"flags":4,"minValue":0.10000000149011612,"maxValue":10,"defaultValue":1,"name":"Scan Speed (x)"},{"id":2213,"flags":4,"minValue":0.05000000074505806,"maxValue":5,"defaultValue":1,"name":"Knob Response (x)"},{"id":2220,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2221,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2222,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2223,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2224,"flags":0,"minValue":-0.30000001192092896,"maxValue":0.30000001192092896,"defaultValue":0,"name":"Crossover Shift"},{"id":2225,"flags":4,"minValue":5,"maxValue":200,"defaultValue":50,"name":"Crossfade Slope"},{"id":2226,"flags":4,"minValue":1,"maxValue":5,"defaultValue":2.1500000953674316,"name":"Organ Sweep"},{"id":2227,"flags":0,"minValue":0.20000000298023224,"maxValue":0.800000011920929,"defaultValue":0.5350000262260437,"name":"WT Scan Start"},{"id":2228,"flags":4,"minValue":1,"maxValue":6,"defaultValue":2.1500000953674316,"name":"WT Scan Span"},{"id":2229,"flags":0,"minValue":0.9700000286102295,"maxValue":1.0299999713897705,"defaultValue":1.003999948501587,"name":"Layer Detune (x)"},{"id":2230,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1,"name":"Fade Stagger (x)"},{"id":2231,"flags":0,"minValue":0,"maxValue":6,"defaultValue":3,"name":"Root Aux Gain"},{"id":2232,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.10000000149011612,"name":"Knob Response"},{"id":2236,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2237,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2238,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2239,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2240,"flags":4,"minValue":10,"maxValue":160,"defaultValue":40,"name":"Frame Rate (fps)"},{"id":2241,"flags":4,"minValue":0.5,"maxValue":6,"defaultValue":1.5,"name":"LPC Drive (x)"},{"id":2242,"flags":0,"minValue":0,"maxValue":48,"defaultValue":36,"name":"Formant Range (st)"},{"id":2243,"flags":4,"minValue":5,"maxValue":50,"defaultValue":20,"name":"Formant Q"},{"id":2244,"flags":0,"minValue":0,"maxValue":6,"defaultValue":2.5,"name":"SAM Shift Range (x)"},{"id":2245,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":2,"name":"LPC Clip"},{"id":2246,"flags":0,"minValue":0,"maxValue":90,"defaultValue":45,"name":"Stretch Slope (st)"},{"id":2247,"flags":4,"minValue":200,"maxValue":3000,"defaultValue":800,"name":"Glottal Tone (Hz)"},{"id":2248,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"SAM Buzz Cutoff (x)"},{"id":2252,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2253,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2254,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2255,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2256,"flags":0,"minValue":0,"maxValue":90,"defaultValue":48,"name":"Pitch Spread (st)"},{"id":2257,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Detune"},{"id":2258,"flags":4,"minValue":0.05000000074505806,"maxValue":2,"defaultValue":0.25,"name":"Grain Size"},{"id":2259,"flags":4,"minValue":0.10000000149011612,"maxValue":10,"defaultValue":1,"name":"Grain Rate (x)"},{"id":2260,"flags":4,"minValue":1,"maxValue":64,"defaultValue":16,"name":"Burst Speed"},{"id":2261,"flags":0,"minValue":0.4000000059604645,"maxValue":1,"defaultValue":0.800000011920929,"name":"Burst Decay"},{"id":2262,"flags":0,"minValue":0.800000011920929,"maxValue":1,"defaultValue":0.9700000286102295,"name":"Size Stagger"},{"id":2263,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1.5,"name":"Grain Jitter"},{"id":2264,"flags":0,"minValue":1,"maxValue":4,"defaultValue":3,"name":"Spread Curve"},{"id":2268,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2269,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2270,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2271,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2272,"flags":0,"minValue":-48,"maxValue":48,"defaultValue":0,"name":"Clock Floor (st)"},{"id":2273,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Band Spread (st)"},{"id":2274,"flags":0,"minValue":60,"maxValue":128,"defaultValue":120,"name":"Resonance Span (st)"},{"id":2275,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Filter Mode Shift"},{"id":2276,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Band Balance"},{"id":2277,"flags":0,"minValue":96,"maxValue":136,"defaultValue":128,"name":"Clock Ceiling (st)"},{"id":2278,"flags":4,"minValue":0.20000000298023224,"maxValue":2,"defaultValue":0.5,"name":"Q Floor"},{"id":2279,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Clock 2 Tracking"},{"id":2284,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2285,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2286,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2287,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2288,"flags":0,"minValue":0,"maxValue":96,"defaultValue":48,"name":"Pitch Spread (st)"},{"id":2289,"flags":0,"minValue":60,"maxValue":132,"defaultValue":120,"name":"Resonance Span (st)"},{"id":2290,"flags":0,"minValue":24,"maxValue":96,"defaultValue":72,"name":"Density Span (st)"},{"id":2291,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.800000011920929,"name":"Reverb Mix"},{"id":2292,"flags":1,"minValue":1,"maxValue":16,"defaultValue":6,"name":"Particles"},{"id":2293,"flags":0,"minValue":36,"maxValue":84,"defaultValue":60,"name":"Density Base (st)"},{"id":2294,"flags":4,"minValue":0.25,"maxValue":16,"defaultValue":1,"name":"Post LP Ratio (x)"},{"id":2295,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":0.5,"name":"Post LP Q"},{"id":2296,"flags":4,"minValue":200,"maxValue":16000,"defaultValue":12000,"name":"Pitch Ceiling (Hz)"},{"id":2297,"flags":0,"minValue":0,"maxValue":0.699999988079071,"defaultValue":0.5,"name":"Reverb Decay"},{"id":2298,"flags":0,"minValue":0.30000001192092896,"maxValue":0.800000011920929,"defaultValue":0.625,"name":"Reverb Diffusion"},{"id":2299,"flags":0,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.75,"name":"Reverb Brightness"},{"id":2300,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2301,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2302,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2303,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2304,"flags":0,"minValue":24,"maxValue":96,"defaultValue":60,"name":"Decay Span (st)"},{"id":2305,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Brightness Span (st)"},{"id":2306,"flags":0,"minValue":-0.949999988079071,"maxValue":0.949999988079071,"defaultValue":-0.6179999709129333,"name":"Stiffness"},{"id":2307,"flags":4,"minValue":0.10000000149011612,"maxValue":4,"defaultValue":1,"name":"Burst Length (cyc)"},{"id":2308,"flags":4,"minValue":1,"maxValue":16,"defaultValue":4,"name":"Exciter Ratio (x)"},{"id":2309,"flags":0,"minValue":24,"maxValue":96,"defaultValue":72,"name":"Exciter Range (st)"},{"id":2310,"flags":0,"minValue":0,"maxValue":24,"defaultValue":12,"name":"Damping Floor (st)"},{"id":2311,"flags":0,"minValue":0.019999999552965164,"maxValue":0.25,"defaultValue":0.22499999403953552,"name":"Stretch"},{"id":2312,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.10000000149011612,"name":"Jitter Depth"},{"id":2313,"flags":0,"minValue":0,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Buzz Depth"},{"id":2314,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Accent Tone"},{"id":2315,"flags":4,"minValue":1,"maxValue":16,"defaultValue":8,"name":"Bow Level"},{"id":2316,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2317,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2318,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2319,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2320,"flags":0,"minValue":0,"maxValue":0.5,"defaultValue":0.014999999664723873,"name":"Strike Position"},{"id":2321,"flags":4,"minValue":50,"maxValue":5000,"defaultValue":500,"name":"Decay Base"},{"id":2322,"flags":0,"minValue":0.8500000238418579,"maxValue":1,"defaultValue":0.9800000190734863,"name":"Stiffness Decay"},{"id":2323,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.15000000596046448,"name":"High Mode Sustain"},{"id":2324,"flags":0,"minValue":24,"maxValue":96,"defaultValue":60,"name":"Mallet Range (st)"},{"id":2325,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":1.5,"name":"Mallet Q"},{"id":2326,"flags":4,"minValue":0.029999999329447746,"maxValue":0.5,"defaultValue":0.11999999731779099,"name":"Strike Level"},{"id":2327,"flags":1,"minValue":1,"maxValue":8,"defaultValue":3,"name":"Anchor Partial"},{"id":2328,"flags":1,"minValue":4,"maxValue":24,"defaultValue":24,"name":"Modes"},{"id":2329,"flags":4,"minValue":1,"maxValue":16,"defaultValue":4,"name":"Bow Level"},{"id":2330,"flags":0,"minValue":40,"maxValue":100,"defaultValue":79.69999694824219,"name":"Decay Span"},{"id":2331,"flags":4,"minValue":0.0010000000474974513,"maxValue":1,"defaultValue":0.009999999776482582,"name":"Structure Slew"},{"id":2332,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2333,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2334,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2335,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2336,"flags":4,"minValue":0.20000000298023224,"maxValue":5,"defaultValue":1,"name":"Click Width (ms)"},{"id":2337,"flags":0,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Click Level"},{"id":2338,"flags":4,"minValue":0.05000000074505806,"maxValue":2,"defaultValue":0.20000000298023224,"name":"Click Tail (ms)"},{"id":2339,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.07999999821186066,"name":"Click Leak"},{"id":2340,"flags":4,"minValue":1,"maxValue":30,"defaultValue":6,"name":"Attack FM Time (ms)"},{"id":2341,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1.7000000476837158,"name":"Attack FM Depth"},{"id":2342,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.07999999821186066,"name":"Self FM Depth"},{"id":2343,"flags":0,"minValue":0,"maxValue":2,"defaultValue":0.800000011920929,"name":"Retrigger Bump"},{"id":2344,"flags":4,"minValue":300,"maxValue":5000,"defaultValue":1500,"name":"Resonance"},{"id":2345,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Drive Floor"},{"id":2346,"flags":0,"minValue":0,"maxValue":8,"defaultValue":3.5,"name":"Aux FM Depth"},{"id":2347,"flags":4,"minValue":1,"maxValue":30,"defaultValue":5,"name":"Aux Transient (ms)"},{"id":2348,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2349,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2350,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2351,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2352,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Shell Stretch (x)"},{"id":2353,"flags":4,"minValue":4,"maxValue":40,"defaultValue":16,"name":"Wire Tone (x)"},{"id":2354,"flags":0,"minValue":24,"maxValue":72,"defaultValue":50,"name":"Wire Decay Span (st)"},{"id":2355,"flags":4,"minValue":1,"maxValue":3,"defaultValue":1.4700000286102295,"name":"Aux Body Ratio (x)"},{"id":2356,"flags":4,"minValue":500,"maxValue":8000,"defaultValue":2000,"name":"Shell Q"},{"id":2357,"flags":4,"minValue":0.05000000074505806,"maxValue":1,"defaultValue":0.25,"name":"Overtone Decay"},{"id":2358,"flags":4,"minValue":0.20000000298023224,"maxValue":5,"defaultValue":1,"name":"Click Width (ms)"},{"id":2359,"flags":0,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Click Level"},{"id":2360,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Shell Drive (x)"},{"id":2361,"flags":0,"minValue":0,"maxValue":8,"defaultValue":4,"name":"Aux FM Depth"},{"id":2362,"flags":4,"minValue":1,"maxValue":40,"defaultValue":7,"name":"Aux FM Time (ms)"},{"id":2363,"flags":0,"minValue":0,"maxValue":150,"defaultValue":40,"name":"Aux Hold (ms)"},{"id":2364,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2365,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2366,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2367,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2368,"flags":4,"minValue":0.5,"maxValue":8,"defaultValue":2,"name":"Metal Pitch (x)"},{"id":2369,"flags":0,"minValue":48,"maxValue":108,"defaultValue":84,"name":"Decay Span (st)"},{"id":2370,"flags":4,"minValue":50,"maxValue":1000,"defaultValue":150,"name":"Tone Base (Hz)"},{"id":2371,"flags":4,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Band Q"},{"id":2372,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Cluster Spread (x)"},{"id":2373,"flags":0,"minValue":36,"maxValue":96,"defaultValue":72,"name":"Tone Span (st)"},{"id":2374,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"HPF Ratio (x)"},{"id":2375,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"Noise Clock (x)"},{"id":2376,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.5,"name":"Choke Level"},{"id":2377,"flags":0,"minValue":0,"maxValue":60,"defaultValue":36,"name":"Choke Span (st)"},{"id":2378,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Ring Mod Upper (x)"},{"id":2379,"flags":4,"minValue":0.0010000000474974513,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Ring Mod Knee"},{"id":2380,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2381,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2382,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2383,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"}]`), Ir = {
  parameters: $r
}, ql = Ir.parameters, Zt = new Map(ql.map((e) => [e.id, e])), w = {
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
}, me = {
  shape: 0,
  rate: 1,
  sync: 2,
  amount: 3,
  skew: 4,
  phase: 5,
  fadeIn: 6,
  retrigger: 7,
  division: 8
}, Qi = 1, Br = 4, Ua = (e, a) => 100 + 16 * e + a, Zi = (e, a) => 200 + 16 * e + a, _a = (e, a) => 1e3 + 16 * e + a, At = [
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
], Nr = [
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
], pl = ["A", "B", "C", "D"], es = (e, a) => 2e3 + 16 * e + a, Mt = (e, a) => es(e, 12 + a), Hr = 9;
function as(e) {
  const a = [];
  for (let t = 0; t < 12; t++) {
    const l = Zt.get(es(e, t));
    if (!l) continue;
    const n = /^(.*?)(?: \((.+)\))?$/.exec(l.name);
    a.push({ k: t, id: l.id, name: n[1], unit: n[2] ?? "", info: l });
  }
  return a;
}
const Tn = ["1/32", "1/16T", "1/16", "1/8T", "1/8", "1/4T", "1/4", "1/2", "1 bar", "2 bar", "4 bar"], Kr = ["Sine", "Triangle", "Saw", "Square", "Random"];
function ts() {
  const e = {};
  for (const a of ql) e[a.id] = a.defaultValue;
  return e;
}
function Fl(e, a) {
  const t = Zt.get(e);
  if (!t || !Number.isFinite(a)) return NaN;
  let l = Math.min(t.maxValue, Math.max(t.minValue, a));
  return t.flags & 1 && (l = Math.round(l)), l;
}
function Ln(e) {
  const a = typeof e == "string" ? JSON.parse(e) : e, t = a && typeof a == "object" && "values" in a ? a.values : a;
  if (!t || typeof t != "object") throw new Error("Plaits state must be an object of parameter values");
  const l = ts();
  for (const [n, i] of Object.entries(t)) {
    const s = Fl(Number(n), Number(i));
    Number.isNaN(s) || (l[Number(n)] = s);
  }
  return l;
}
function Rn(e, a) {
  const t = {};
  for (const l of ql) {
    const n = e[l.id];
    n !== void 0 && n !== l.defaultValue && (t[String(l.id)] = n);
  }
  return { format: "plaits-browser", version: 1, ...a ? { name: a } : {}, values: t };
}
const ua = -135, Na = 135;
function Bt(e, a, t, l) {
  const n = (l - 90) * Math.PI / 180;
  return [e + t * Math.cos(n), a + t * Math.sin(n)];
}
function gl(e, a, t, l, n) {
  n < l && ([l, n] = [n, l]), n - l < 0.5 && (n = l + 0.5);
  const [i, s] = Bt(e, a, t, l), [u, r] = Bt(e, a, t, n);
  return `M${i.toFixed(2)} ${s.toFixed(2)}A${t} ${t} 0 ${n - l > 180 ? 1 : 0} 1 ${u.toFixed(2)} ${r.toFixed(2)}`;
}
function jr(e, a) {
  return e = Math.min(1, Math.max(0, e)), a >= 0 ? 1 - Math.pow(1 - e, 1 + 3 * a) : Math.pow(e, 1 - 3 * a);
}
function Fe(e) {
  const a = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/i.exec(e.replace(",", "."));
  if (!a) return NaN;
  const t = Number(a[0]);
  return /^\s*k/i.test(e.slice(a.index + a[0].length)) ? t * 1e3 : t;
}
const Ue = {
  format: (e) => `${Math.round(e * 100)}%`,
  parse: (e) => Fe(e) / 100
}, Pt = {
  format: (e) => `${e > 0 ? "+" : ""}${Math.round(e * 100)}`,
  parse: (e) => Fe(e) / 100
}, at = {
  format: (e) => e < 1e3 ? `${e.toFixed(e < 10 ? 1 : 0)} ms` : `${(e / 1e3).toFixed(2)} s`,
  // "250", "250 ms", "1.5 s"
  parse: (e) => {
    const a = e.replace(/[-+\d.,\s]/g, "").toLowerCase();
    return a === "s" || a === "sec" ? Fe(e) * 1e3 : Fe(e);
  }
}, Wr = { format: (e) => `${e > 0 ? "+" : ""}${e} st`, parse: Fe }, Ur = { format: (e) => `${e > 0 ? "+" : ""}${Math.round(e)} ct`, parse: Fe }, Gr = {
  format: (e) => e <= 0 ? "-inf" : `${(20 * Math.log10(e)).toFixed(1)} dB`,
  parse: (e) => /inf/i.test(e) ? 0 : Math.pow(10, Fe(e) / 20)
}, zr = { format: (e) => `${e < 10 ? e.toFixed(2) : e.toFixed(1)} Hz`, parse: Fe }, qr = { format: (e) => `${Math.round(e * 360)}°`, parse: (e) => Fe(e) / 360 }, Jr = {
  format: (e) => Math.abs(e) < 5e-3 ? "Both" : e < 0 ? `Out ${Math.round(-e * 100)}` : `Aux ${Math.round(e * 100)}`,
  // "both", "out 30", "aux 30", or a signed -100..100
  parse: (e) => {
    if (/both/i.test(e)) return 0;
    const a = Math.abs(Fe(e)) / 100;
    return /out/i.test(e) ? -a : /aux/i.test(e) ? a : Fe(e) / 100;
  }
}, Xr = {
  format: (e) => Tn[e] ?? "",
  parse: (e) => {
    const a = e.replace(/\s+/g, "").toLowerCase(), t = Tn.findIndex((l) => l.replace(/\s+/g, "").toLowerCase() === a);
    return t < 0 ? NaN : t;
  }
};
function Yr(e, a = !1) {
  return {
    format: (t) => {
      const l = Math.abs(t), n = a || l >= 100 ? t.toFixed(0) : l >= 10 ? t.toFixed(1) : l >= 1 ? t.toFixed(2) : t.toFixed(3);
      return e ? `${n} ${e}` : n;
    },
    parse: Fe
  };
}
const ia = Symbol("plaits-editor");
function Qr(e) {
  const a = /* @__PURE__ */ zt(ts()), t = /* @__PURE__ */ Ae("Init"), l = /* @__PURE__ */ Ae(0), n = /* @__PURE__ */ Ae("matrix"), i = /* @__PURE__ */ Ae(null), s = /* @__PURE__ */ new Map();
  let u = !1, r = 1, c = null;
  function f() {
    if (u = !1, !s.size) return;
    const m = [...s].map(([p, x]) => ({ id: p, value: x }));
    s.clear(), e.parameters(m, c ?? r++);
  }
  function V(m) {
    for (const [p, x] of Object.entries(m)) a[Number(p)] = x;
  }
  return {
    values: a,
    presetName: t,
    activity: l,
    tab: n,
    history: i,
    requestHistory: (m) => e.history(m),
    /** Start of a continuous edit (a knob or matrix drag): its reports share one gesture id. */
    beginGesture() {
      f(), c = r++;
    },
    endGesture() {
      f(), c = null;
    },
    get(m) {
      return a[m];
    },
    /** A user edit: stored and reported to the host (batched per task). */
    set(m, p) {
      const x = Fl(m, p);
      Number.isNaN(x) || a[m] === x || (a[m] = x, s.set(m, x), u || (u = !0, queueMicrotask(f)));
    },
    /** Total matrix depth on a target row, for the knob rings. */
    targetDepth(m) {
      let p = 0;
      for (let x = 0; x < At.length; ++x) p += Math.abs(a[_a(m, x)]);
      return p * a[w.modAmount];
    },
    /** A user-chosen whole patch: replaces everything and reports it. */
    applyPreset(m) {
      s.clear(), V(Ln(m)), t.value = m.name ?? "Untitled", e.preset(Rn(a, t.value));
    },
    // Host-facing, silent.
    loadState(m) {
      V(Ln(m));
      const p = typeof m == "string" ? JSON.parse(m) : m;
      t.value = p && typeof p.name == "string" ? p.name : "Untitled";
    },
    setParameters(m) {
      for (const { id: p, value: x } of m) {
        if (!Zt.has(p)) continue;
        const _ = Fl(p, x);
        Number.isNaN(_) || (a[p] = _);
      }
    },
    getState() {
      return Rn(a, t.value);
    },
    getParameterValues() {
      const m = {};
      for (const [p, x] of Object.entries(a)) m[p] = x;
      return m;
    }
  };
}
const Zr = 200, eo = 10;
function ls(e, a, t) {
  if (e.button !== 0) return;
  e.preventDefault();
  const l = e.currentTarget;
  try {
    l == null || l.setPointerCapture(e.pointerId);
  } catch {
  }
  let n = e.clientY, i = 0;
  const s = (r) => {
    if (r.pointerId !== e.pointerId) return;
    const c = n - r.clientY;
    n = r.clientY, i += (r.shiftKey ? c / eo : c) / Zr, a(i);
  }, u = (r) => {
    if (!(r instanceof PointerEvent && r.pointerId !== e.pointerId)) {
      window.removeEventListener("pointermove", s, !0), window.removeEventListener("pointerup", u, !0), window.removeEventListener("pointercancel", u, !0), window.removeEventListener("blur", u);
      try {
        l != null && l.hasPointerCapture(e.pointerId) && l.releasePointerCapture(e.pointerId);
      } catch {
      }
      t == null || t();
    }
  };
  window.addEventListener("pointermove", s, !0), window.addEventListener("pointerup", u, !0), window.addEventListener("pointercancel", u, !0), window.addEventListener("blur", u);
}
const ao = ["width", "height", "viewBox", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"], to = ["stroke-width", "d"], lo = ["stroke-width", "d"], no = ["stroke-width", "d"], io = ["cx", "cy", "r"], so = ["x1", "y1", "x2", "y2"], uo = { class: "kname" }, ro = {
  key: 0,
  class: "ksub"
}, oo = ["aria-label", "onKeydown"], ee = /* @__PURE__ */ ma({
  __name: "Knob",
  props: {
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
    const a = e, t = ke(ia), l = se(() => Zt.get(a.id)), n = se(() => t.values[a.id]), i = se(() => (l.value.flags & Qi) !== 0), s = se(() => a.curve ?? (l.value.flags & Br ? "log" : void 0));
    function u(O) {
      const { minValue: j, maxValue: ie } = l.value;
      return s.value === "pow" ? Math.cbrt(Math.max(0, (O - j) / (ie - j))) : s.value === "log" ? Math.log(O / j) / Math.log(ie / j) : (O - j) / (ie - j);
    }
    function r(O) {
      const { minValue: j, maxValue: ie } = l.value;
      return O = Math.min(1, Math.max(0, O)), s.value === "pow" ? j + (ie - j) * O * O * O : s.value === "log" ? j * Math.pow(ie / j, O) : j + (ie - j) * O;
    }
    const c = se(() => a.size === "big" ? 46 : a.size === "small" ? 26 : 32), f = se(() => c.value + 8), V = se(() => a.size === "big" ? 4 : 3), m = se(() => ua + Math.min(1, Math.max(0, u(n.value))) * (Na - ua)), p = se(() => {
      const O = f.value / 2, j = c.value / 2, ie = V.value, Va = l.value.minValue < 0 && l.value.maxValue > 0 ? ua + u(0) * (Na - ua) : ua;
      let pa = "";
      if (a.target !== void 0) {
        const Q = t.targetDepth(a.target) * (a.ringScale ?? 1) * (Na - ua);
        Q > 0 && (pa = gl(O, O, j + ie + 1, Math.max(ua, m.value - Q), Math.min(Na, m.value + Q)));
      }
      const [Aa, La] = Bt(O, O, j * 0.55, m.value), [mt, de] = Bt(O, O, j - ie, m.value);
      return { c: O, r: j, w: ie, track: gl(O, O, j, ua, Na), value: gl(O, O, j, Va, m.value), mod: pa, ptr: { x1: Aa, y1: La, x2: mt, y2: de } };
    }), x = /* @__PURE__ */ Ae(!1);
    function _(O) {
      if (O.button !== 0) return;
      if (O.altKey) {
        t.set(a.id, l.value.defaultValue);
        return;
      }
      const j = u(n.value);
      x.value = !0, t.beginGesture(), ls(O, (ie) => t.set(a.id, r(j + ie)), () => {
        x.value = !1, t.endGesture();
      });
    }
    function k(O) {
      const j = O.key === "PageUp" || O.key === "PageDown" ? 0.1 : O.shiftKey ? 1e-3 : 0.01, ie = O.key === "ArrowUp" || O.key === "ArrowRight" || O.key === "PageUp" ? 1 : O.key === "ArrowDown" || O.key === "ArrowLeft" || O.key === "PageDown" ? -1 : 0;
      if (ie)
        t.set(a.id, i.value && j !== 0.1 ? n.value + ie : r(u(n.value) + ie * j));
      else if (O.key === "Home") t.set(a.id, l.value.minValue);
      else if (O.key === "End") t.set(a.id, l.value.maxValue);
      else if (O.key === "Delete" || O.key === "Backspace") t.set(a.id, l.value.defaultValue);
      else if (O.key === "Enter") D();
      else return;
      O.preventDefault();
    }
    const F = /* @__PURE__ */ Ae(!1), T = /* @__PURE__ */ Ae(""), B = /* @__PURE__ */ Ae();
    async function D() {
      var O, j;
      T.value = a.display.format(n.value), F.value = !0, await jl(), (O = B.value) == null || O.focus(), (j = B.value) == null || j.select();
    }
    function ne() {
      if (!F.value) return;
      F.value = !1;
      const O = a.display.parse(T.value);
      Number.isFinite(O) && t.set(a.id, O);
    }
    function _e() {
      F.value = !1;
    }
    return (O, j) => (L(), I("div", {
      class: Ca(["knob", { big: e.size === "big", dragging: x.value }])
    }, [
      (L(), I("svg", {
        class: "dial",
        width: f.value,
        height: f.value,
        viewBox: `0 0 ${f.value} ${f.value}`,
        tabindex: "0",
        role: "slider",
        "aria-label": e.name,
        "aria-valuemin": l.value.minValue,
        "aria-valuemax": l.value.maxValue,
        "aria-valuenow": n.value,
        "aria-valuetext": e.display.format(n.value),
        onPointerdown: _,
        onDblclick: D,
        onKeydown: k
      }, [
        C("path", {
          class: "trk",
          "stroke-width": p.value.w,
          d: p.value.track
        }, null, 8, to),
        C("path", {
          class: "val",
          "stroke-width": p.value.w,
          d: p.value.value
        }, null, 8, lo),
        p.value.mod ? (L(), I("path", {
          key: 0,
          class: "modarc",
          "stroke-width": p.value.w - 1,
          d: p.value.mod
        }, null, 8, no)) : Da("", !0),
        C("circle", {
          class: "cap",
          cx: p.value.c,
          cy: p.value.c,
          r: p.value.r - p.value.w - 2
        }, null, 8, io),
        C("line", {
          class: "ptr",
          x1: p.value.ptr.x1,
          y1: p.value.ptr.y1,
          x2: p.value.ptr.x2,
          y2: p.value.ptr.y2
        }, null, 8, so)
      ], 40, ao)),
      C("div", uo, J(e.name), 1),
      e.sub !== void 0 ? (L(), I("div", ro, J(e.sub), 1)) : Da("", !0),
      F.value ? vi((L(), I("input", {
        key: 1,
        ref_key: "input",
        ref: B,
        "onUpdate:modelValue": j[0] || (j[0] = (ie) => T.value = ie),
        class: "kval kedit",
        "aria-label": `${e.name} value`,
        onKeydown: [
          It(et(ne, ["prevent"]), ["enter"]),
          It(et(_e, ["prevent"]), ["escape"])
        ],
        onBlur: ne
      }, null, 40, oo)), [
        [Yi, T.value]
      ]) : (L(), I("div", {
        key: 2,
        class: "kval",
        onDblclick: D
      }, J(e.display.format(n.value)), 33))
    ], 2));
  }
}), fo = { class: "mcard" }, co = ["value", "aria-label"], mo = ["value"], Vo = ["viewBox"], po = ["d"], go = ["d"], ho = { class: "row" }, hl = 340, Ha = 64, xo = /* @__PURE__ */ ma({
  __name: "EnvCard",
  props: {
    index: {},
    name: {}
  },
  setup(e) {
    const a = e, t = ke(ia), l = (s) => Ua(a.index, s), n = [[0, "Hold sustain"], [1, "Trigger (one-shot)"], [2, "Loop"]], i = se(() => {
      const s = (F) => t.values[l(F)], u = s(re.attack), r = s(re.decay), c = s(re.sustain), f = s(re.release), V = s(re.loop) === 1 ? 0 : Math.max(60, 0.25 * (u + r + f)), m = hl / (u + r + V + f || 1), p = (F) => Ha - 4 - F * (Ha - 8), x = [], _ = (F, T, B, D, ne, _e) => {
        for (let O = 0; O <= _e; O++) {
          const j = O / _e;
          x.push([(F + j * T) * m, p(B + (D - B) * jr(j, ne))]);
        }
      };
      _(0, u, 0, 1, s(re.attackSlope), 16), _(u, r, 1, c, s(re.decaySlope), 32), x.push([(u + r + V) * m, p(c)]), _(u + r + V, f, c, 0, s(re.releaseSlope), 32);
      const k = x.map((F, T) => `${T ? "L" : "M"}${F[0].toFixed(1)} ${F[1].toFixed(1)}`).join("");
      return { path: k, area: `${k}L${hl} ${Ha - 4}L0 ${Ha - 4}Z` };
    });
    return (s, u) => (L(), I("div", fo, [
      C("header", null, [
        C("span", null, J(e.name), 1),
        C("select", {
          value: h(t).values[l(h(re).loop)],
          "aria-label": `${e.name} loop mode`,
          onChange: u[0] || (u[0] = (r) => h(t).set(l(h(re).loop), Number(r.target.value)))
        }, [
          (L(), I(z, null, pe(n, ([r, c]) => C("option", {
            key: r,
            value: r
          }, J(c), 9, mo)), 64))
        ], 40, co)
      ]),
      (L(), I("svg", {
        class: "plot",
        viewBox: `0 0 ${hl} ${Ha}`,
        preserveAspectRatio: "none"
      }, [
        C("path", {
          class: "area",
          d: i.value.area
        }, null, 8, po),
        C("path", {
          class: "curve",
          d: i.value.path
        }, null, 8, go)
      ], 8, Vo)),
      C("div", ho, [
        K(ee, {
          id: l(h(re).attack),
          name: "Attack",
          curve: "pow",
          display: h(at)
        }, null, 8, ["id", "display"]),
        K(ee, {
          id: l(h(re).decay),
          name: "Decay",
          curve: "pow",
          display: h(at)
        }, null, 8, ["id", "display"]),
        K(ee, {
          id: l(h(re).sustain),
          name: "Sustain",
          display: h(Ue)
        }, null, 8, ["id", "display"]),
        K(ee, {
          id: l(h(re).release),
          name: "Release",
          curve: "pow",
          display: h(at)
        }, null, 8, ["id", "display"]),
        K(ee, {
          id: l(h(re).attackSlope),
          name: "A slope",
          size: "small",
          display: h(Pt)
        }, null, 8, ["id", "display"]),
        K(ee, {
          id: l(h(re).decaySlope),
          name: "D slope",
          size: "small",
          display: h(Pt)
        }, null, 8, ["id", "display"]),
        K(ee, {
          id: l(h(re).releaseSlope),
          name: "R slope",
          size: "small",
          display: h(Pt)
        }, null, 8, ["id", "display"])
      ])
    ]));
  }
}), vo = {
  key: 0,
  class: "internals"
}, bo = { class: "slots" }, yo = { class: "slotname" }, _o = ["value", "aria-label", "onChange"], So = ["value"], wo = { class: "igrid" }, Co = {
  key: 0,
  class: "badge"
}, Ao = {
  key: 1,
  class: "lbl"
}, Mo = /* @__PURE__ */ ma({
  __name: "InternalsTab",
  setup(e) {
    const a = ke(ia), t = se(() => a.values[w.engine]), l = se(() => as(t.value)), n = se(() => {
      const s = /* @__PURE__ */ new Map();
      return pl.forEach((u, r) => {
        const c = a.values[Mt(t.value, r)];
        c >= 0 && !s.has(c) && s.set(c, r);
      }), s;
    });
    function i(s, u) {
      a.set(Mt(t.value, s), Number(u.target.value));
    }
    return (s, u) => l.value.length ? (L(), I("div", vo, [
      C("div", bo, [
        (L(!0), I(z, null, pe(h(pl), (r, c) => (L(), I("label", {
          key: r,
          class: "slot"
        }, [
          C("span", yo, J(r), 1),
          C("select", {
            value: h(a).values[h(Mt)(t.value, c)],
            "aria-label": `Internal ${r}`,
            onChange: (f) => i(c, f)
          }, [
            u[0] || (u[0] = C("option", { value: -1 }, "—", -1)),
            (L(!0), I(z, null, pe(l.value, (f) => (L(), I("option", {
              key: f.k,
              value: f.k
            }, J(f.name), 9, So))), 128))
          ], 40, _o)
        ]))), 128))
      ]),
      C("div", wo, [
        (L(!0), I(z, null, pe(l.value, (r) => (L(), I("div", {
          key: `${t.value}-${r.k}`,
          class: "icell"
        }, [
          n.value.has(r.k) ? (L(), I("span", Co, J(h(pl)[n.value.get(r.k)]), 1)) : Da("", !0),
          K(ee, {
            id: r.id,
            name: r.name,
            display: h(Yr)(r.unit, (r.info.flags & h(Qi)) !== 0),
            target: n.value.has(r.k) ? h(Hr) + n.value.get(r.k) : void 0
          }, null, 8, ["id", "name", "display", "target"])
        ]))), 128))
      ])
    ])) : (L(), I("div", Ao, "—"));
  }
}), Po = { class: "mcard" }, ko = { class: "row" }, Eo = ["value", "aria-label"], Fo = ["value"], Oo = ["aria-pressed"], Do = ["aria-pressed"], To = ["viewBox"], Lo = ["y1", "y2"], Ro = ["d"], $o = { class: "row" }, xl = 340, Ka = 64, Io = /* @__PURE__ */ ma({
  __name: "LfoCard",
  props: {
    index: {}
  },
  setup(e) {
    const a = e, t = ke(ia), l = (u) => Zi(a.index, u), n = se(() => t.values[l(me.sync)] > 0.5), i = (u) => t.set(l(u), t.values[l(u)] > 0.5 ? 0 : 1), s = se(() => {
      const u = (x) => t.values[l(x)], r = u(me.shape), c = u(me.phase), f = u(me.amount), V = Math.min(0.98, Math.max(0.02, u(me.skew))), m = [0.6, -0.4, 0.9, -0.8, 0.1, 0.5, -0.2, -0.7, 0.3], p = [];
      for (let x = 0; x <= 200; x++) {
        const _ = x / 200, k = (_ * 2 + c) % 1, F = k < V ? 0.5 * k / V : 0.5 + 0.5 * (k - V) / (1 - V);
        let T;
        r === 0 ? T = Math.sin(2 * Math.PI * F) : r === 1 ? T = F < 0.5 ? 4 * F - 1 : 3 - 4 * F : r === 2 ? T = 1 - 2 * F : r === 3 ? T = k < V ? 1 : -1 : T = m[Math.floor((_ * 2 + c) * 4) % m.length], p.push(`${x ? "L" : "M"}${(_ * xl).toFixed(1)} ${(Ka / 2 - T * f * (Ka / 2 - 5)).toFixed(1)}`);
      }
      return p.join("");
    });
    return (u, r) => (L(), I("div", Po, [
      C("header", null, [
        C("span", null, "LFO " + J(e.index + 1), 1),
        C("span", ko, [
          C("select", {
            value: h(t).values[l(h(me).shape)],
            "aria-label": `LFO ${e.index + 1} shape`,
            onChange: r[0] || (r[0] = (c) => h(t).set(l(h(me).shape), Number(c.target.value)))
          }, [
            (L(!0), I(z, null, pe(h(Kr), (c, f) => (L(), I("option", {
              key: f,
              value: f
            }, J(c), 9, Fo))), 128))
          ], 40, Eo),
          C("button", {
            class: "pill",
            "aria-pressed": n.value,
            onClick: r[1] || (r[1] = (c) => i(h(me).sync))
          }, "Sync", 8, Oo),
          C("button", {
            class: "pill",
            "aria-pressed": h(t).values[l(h(me).retrigger)] > 0.5,
            onClick: r[2] || (r[2] = (c) => i(h(me).retrigger))
          }, "Retrig", 8, Do)
        ])
      ]),
      (L(), I("svg", {
        class: "plot",
        viewBox: `0 0 ${xl} ${Ka}`,
        preserveAspectRatio: "none"
      }, [
        C("line", {
          class: "mid",
          x1: "0",
          x2: xl,
          y1: Ka / 2,
          y2: Ka / 2
        }, null, 8, Lo),
        C("path", {
          class: "curve",
          d: s.value
        }, null, 8, Ro)
      ], 8, To)),
      C("div", $o, [
        n.value ? (L(), ut(ee, {
          key: 0,
          id: l(h(me).division),
          name: "Rate",
          display: h(Xr)
        }, null, 8, ["id", "display"])) : (L(), ut(ee, {
          key: 1,
          id: l(h(me).rate),
          name: "Rate",
          curve: "log",
          display: h(zr)
        }, null, 8, ["id", "display"])),
        K(ee, {
          id: l(h(me).amount),
          name: "Amount",
          display: h(Ue)
        }, null, 8, ["id", "display"]),
        K(ee, {
          id: l(h(me).skew),
          name: "Shape",
          display: h(Ue)
        }, null, 8, ["id", "display"]),
        K(ee, {
          id: l(h(me).phase),
          name: "Phase",
          display: h(qr)
        }, null, 8, ["id", "display"]),
        K(ee, {
          id: l(h(me).fadeIn),
          name: "Fade in",
          curve: "pow",
          display: h(at)
        }, null, 8, ["id", "display"])
      ])
    ]));
  }
}), Bo = { class: "mx" }, No = ["colspan"], Ho = {
  key: 0,
  class: "sub"
}, Ko = {
  key: 1,
  class: "sub"
}, jo = ["title", "aria-label", "aria-valuenow", "onPointerdown", "onDblclick", "onKeydown"], Wo = ["aria-label", "onKeydown", "onBlur"], Uo = { class: "t" }, Go = { class: "mxfoot" }, zo = /* @__PURE__ */ ma({
  __name: "MatrixTab",
  setup(e) {
    const a = ke(ia), t = se(() => {
      const x = [];
      for (const _ of At) {
        const k = x[x.length - 1];
        k && k.name === _.group ? k.span++ : x.push({ name: _.group, span: 1 });
      }
      return x;
    }), l = se(() => {
      const x = a.values[w.engine], _ = as(x);
      return [0, 1, 2, 3].map((k) => {
        var F;
        return ((F = _.find((T) => T.k === a.values[Mt(x, k)])) == null ? void 0 : F.name) ?? "—";
      });
    }), n = (x, _) => Math.round(a.values[_a(x, _)] * 100), i = (x, _, k) => a.set(_a(x, _), Math.round(Math.max(-1, Math.min(1, k)) * 100) / 100), s = /* @__PURE__ */ Ae("");
    function u(x, _, k) {
      if (x.button !== 0 || c.value) return;
      if (x.altKey) {
        i(_, k, 0);
        return;
      }
      const F = a.values[_a(_, k)];
      s.value = `${_}:${k}`, a.beginGesture(), ls(x, (T) => i(_, k, F + 2 * T), () => {
        s.value = "", a.endGesture();
      });
    }
    function r(x, _, k) {
      const F = a.values[_a(_, k)], T = x.shiftKey ? 0.01 : 0.05;
      if (x.key === "ArrowUp" || x.key === "ArrowRight") i(_, k, F + T);
      else if (x.key === "ArrowDown" || x.key === "ArrowLeft") i(_, k, F - T);
      else if (x.key === "Delete" || x.key === "Backspace") i(_, k, 0);
      else if (x.key === "Enter") V(_, k);
      else return;
      x.preventDefault();
    }
    const c = /* @__PURE__ */ Ae(""), f = /* @__PURE__ */ Ae("");
    async function V(x, _) {
      var F;
      c.value = `${x}:${_}`, f.value = String(n(x, _)), await jl();
      const k = (F = p.value) == null ? void 0 : F.querySelector("input.cedit");
      k == null || k.focus(), k == null || k.select();
    }
    function m(x, _) {
      if (c.value !== `${x}:${_}`) return;
      c.value = "";
      const k = Number.parseFloat(f.value.replace(",", "."));
      Number.isFinite(k) && i(x, _, k / 100);
    }
    const p = /* @__PURE__ */ Ae();
    return (x, _) => (L(), I(z, null, [
      C("div", {
        ref_key: "root",
        ref: p,
        class: "mxwrap"
      }, [
        C("table", Bo, [
          C("thead", null, [
            C("tr", null, [
              _[3] || (_[3] = C("th", null, null, -1)),
              (L(!0), I(z, null, pe(t.value, (k) => (L(), I("th", {
                key: k.name,
                class: "grp",
                colspan: k.span
              }, J(k.name), 9, No))), 128))
            ]),
            C("tr", null, [
              _[4] || (_[4] = C("th", null, null, -1)),
              (L(!0), I(z, null, pe(h(At), (k) => (L(), I("th", {
                key: k.name
              }, J(k.name), 1))), 128))
            ])
          ]),
          C("tbody", null, [
            (L(!0), I(z, null, pe(h(Nr), (k, F) => (L(), I("tr", {
              key: k.name
            }, [
              C("th", null, [
                Ui(J(k.name), 1),
                "unit" in k ? (L(), I("span", Ho, J(k.unit), 1)) : "slot" in k ? (L(), I("span", Ko, J(l.value[k.slot]), 1)) : Da("", !0)
              ]),
              (L(!0), I(z, null, pe(h(At), (T, B) => (L(), I("td", {
                key: T.name
              }, [
                C("div", {
                  class: Ca(["cell", [n(F, B) === 0 ? "zero" : "on", { dragging: s.value === `${F}:${B}` }]]),
                  title: `${T.name} → ${k.name}`,
                  tabindex: "0",
                  role: "slider",
                  "aria-label": `${T.name} to ${k.name}`,
                  "aria-valuemin": "-100",
                  "aria-valuemax": "100",
                  "aria-valuenow": n(F, B),
                  onPointerdown: (D) => u(D, F, B),
                  onDblclick: (D) => V(F, B),
                  onKeydown: (D) => r(D, F, B)
                }, [
                  c.value === `${F}:${B}` ? vi((L(), I("input", {
                    key: 0,
                    "onUpdate:modelValue": _[0] || (_[0] = (D) => f.value = D),
                    class: "cedit",
                    "aria-label": `${T.name} to ${k.name} amount`,
                    onKeydown: [
                      It(et((D) => m(F, B), ["prevent", "stop"]), ["enter"]),
                      _[1] || (_[1] = It(et((D) => c.value = "", ["prevent", "stop"]), ["escape"]))
                    ],
                    onBlur: (D) => m(F, B),
                    onPointerdown: _[2] || (_[2] = et(() => {
                    }, ["stop"]))
                  }, null, 40, Wo)), [
                    [Yi, f.value]
                  ]) : (L(), I(z, { key: 1 }, [
                    C("span", {
                      class: Ca(["f", n(F, B) >= 0 ? "p" : "n"]),
                      style: Wt({ width: `${Math.abs(n(F, B)) / 2}%` })
                    }, null, 6),
                    C("span", Uo, J(n(F, B) > 0 ? "+" : "") + J(n(F, B)), 1)
                  ], 64))
                ], 42, jo)
              ]))), 128))
            ]))), 128))
          ])
        ])
      ], 512),
      C("div", Go, [
        K(ee, {
          id: h(w).modTime,
          name: "Time",
          display: h(Pt)
        }, null, 8, ["id", "display"]),
        K(ee, {
          id: h(w).modAmount,
          name: "Amount",
          display: h(Ue)
        }, null, 8, ["id", "display"])
      ])
    ], 64));
  }
}), qo = { class: "seg" }, Jo = ["aria-pressed", "onClick"], _t = /* @__PURE__ */ ma({
  __name: "Seg",
  props: {
    id: {},
    options: {}
  },
  setup(e) {
    const a = ke(ia);
    return (t, l) => (L(), I("span", qo, [
      (L(!0), I(z, null, pe(e.options, ([n, i]) => (L(), I("button", {
        key: n,
        "aria-pressed": h(a).values[e.id] === n,
        onClick: (s) => h(a).set(e.id, n)
      }, J(i), 9, Jo))), 128))
    ]));
  }
}), Xo = { class: "field" }, Yo = { class: "lbl" }, Qo = { class: "stepper" }, Zo = ["disabled", "aria-label"], ef = ["disabled", "aria-label"], $n = /* @__PURE__ */ ma({
  __name: "Stepper",
  props: {
    id: {},
    label: {},
    disabled: { type: Boolean }
  },
  setup(e) {
    const a = ke(ia);
    return (t, l) => (L(), I("div", Xo, [
      C("span", Yo, J(e.label), 1),
      C("span", Qo, [
        C("button", {
          disabled: e.disabled,
          "aria-label": `Decrease ${e.label}`,
          onClick: l[0] || (l[0] = (n) => h(a).set(e.id, h(a).values[e.id] - 1))
        }, "−", 8, Zo),
        C("span", null, J(e.disabled ? 1 : h(a).values[e.id]), 1),
        C("button", {
          disabled: e.disabled,
          "aria-label": `Increase ${e.label}`,
          onClick: l[1] || (l[1] = (n) => h(a).set(e.id, h(a).values[e.id] + 1))
        }, "+", 8, ef)
      ])
    ]));
  }
}), In = [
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
], af = [
  { label: "Pitched", engines: [8, 9, 10, 11, 12, 13, 14, 15] },
  { label: "Perc", engines: [16, 17, 18, 19, 20, 21, 22, 23] },
  { label: "FW 1.2", engines: [0, 1, 2, 3, 4, 5, 6, 7] }
], Bn = { amp: 0, env2: 1, env3: 2, lfo1: 3, lfo2: 4, vel: 5, key: 6, rand: 7, bend: 8, press: 9, slide: 10, modw: 11 }, Nn = { pitch: 0, harmonics: 1, timbre: 2, morph: 3, level: 4, outAux: 5, accent: 6, colour: 7, decay: 8 };
function Ce(e, a, t = []) {
  const l = {};
  for (const [n, i] of Object.entries(a)) l[n] = i;
  l[String(_a(Nn.accent, Bn.vel))] = 1;
  for (const [n, i, s] of t) l[String(_a(Nn[n], Bn[i]))] = s;
  return { format: "plaits-browser", version: 1, name: e, values: l };
}
const vl = (e, a, t, l) => ({
  [Ua(0, re.attack)]: e,
  [Ua(0, re.decay)]: a,
  [Ua(0, re.sustain)]: t,
  [Ua(0, re.release)]: l
}), Pa = 2, St = [
  Ce("Init", {}),
  Ce(
    "Wood Block",
    { [w.engine]: 20, [w.harmonics]: 0.3, [w.timbre]: 0.7, [w.morph]: 0.35, [w.lpgMode]: Pa },
    [["harmonics", "key", 0.25], ["harmonics", "rand", 0.12], ["timbre", "vel", 0.35], ["timbre", "slide", 0.4], ["morph", "press", 0.45]]
  ),
  Ce(
    "Kick",
    { [w.engine]: 21, [w.harmonics]: 0.35, [w.timbre]: 0.4, [w.morph]: 0.45, [w.lpgMode]: Pa, [w.coarse]: -12 },
    [["harmonics", "vel", 0.3]]
  ),
  Ce(
    "Snare",
    { [w.engine]: 22, [w.harmonics]: 0.55, [w.timbre]: 0.5, [w.morph]: 0.4, [w.lpgMode]: Pa },
    [["harmonics", "slide", 0.45], ["timbre", "rand", 0.2]]
  ),
  Ce(
    "Hat",
    { [w.engine]: 23, [w.harmonics]: 0.7, [w.timbre]: 0.65, [w.morph]: 0.2, [w.lpgMode]: Pa, [w.coarse]: 24 },
    [["morph", "press", 0.6], ["morph", "vel", 0.15], ["timbre", "lfo1", 0.12]]
  ),
  Ce(
    "Pluck",
    { [w.engine]: 19, [w.harmonics]: 0.6, [w.timbre]: 0.55, [w.morph]: 0.5, [w.lpgMode]: Pa },
    [["harmonics", "slide", 0.6]]
  ),
  Ce(
    "FM Blip",
    {
      [w.engine]: 10,
      [w.harmonics]: 0.62,
      [w.timbre]: 0.4,
      [w.morph]: 0.3,
      [w.lpgColour]: 0.3,
      [w.lpgDecay]: 0.25,
      ...vl(2, 150, 0, 100)
    },
    [["timbre", "env2", 0.7], ["timbre", "vel", 0.25], ["pitch", "env2", 0.5], ["harmonics", "rand", 0.3]]
  ),
  Ce(
    "Rain",
    { [w.engine]: 18, [w.harmonics]: 0.5, [w.timbre]: 0.35, [w.morph]: 0.7, [w.lpgColour]: 0.7 },
    [["timbre", "press", 0.7], ["morph", "lfo2", 0.2]]
  ),
  Ce(
    "String Pad",
    {
      [w.engine]: 6,
      [w.harmonics]: 0.2,
      [w.timbre]: 0.5,
      [w.morph]: 0.4,
      ...vl(400, 800, 0.8, 1200),
      [Zi(0, me.rate)]: 0.3
    },
    [["morph", "lfo1", 0.2], ["timbre", "press", 0.4]]
  ),
  Ce(
    "Talker",
    { [w.engine]: 15, [w.harmonics]: 0.75, ...vl(2, 400, 0, 150) },
    [["morph", "rand", 1], ["timbre", "slide", 0.4]]
  ),
  Ce(
    "Mono Bass",
    {
      [w.engine]: 0,
      [w.harmonics]: 0.4,
      [w.timbre]: 0.35,
      [w.morph]: 0.2,
      [w.voiceMode]: 2,
      [w.glide]: 60,
      [w.coarse]: -12,
      [w.lpgMode]: 1
    },
    [["timbre", "env2", 0.4], ["timbre", "vel", 0.2]]
  ),
  Ce("DX Bell", { [w.engine]: 2, [w.harmonics]: 0.2, [w.timbre]: 0.5, [w.morph]: 0.5, [w.lpgMode]: Pa })
], tf = { class: "device" }, lf = { class: "titlebar" }, nf = { class: "lbl" }, sf = {
  key: 0,
  selected: ""
}, uf = ["value", "selected"], rf = {
  class: "voicedots",
  "aria-hidden": "true"
}, of = ["disabled", "title"], ff = ["disabled", "title"], df = { class: "editor" }, cf = { class: "sec" }, mf = { class: "banks" }, Vf = { class: "bl" }, pf = ["aria-pressed", "title", "onClick"], gf = ["title"], hf = { class: "row spread" }, xf = { class: "row spread" }, vf = { class: "sec" }, bf = { class: "field" }, yf = { class: "field" }, _f = { class: "row" }, Sf = { class: "field" }, wf = { class: "row" }, Cf = { class: "row" }, Af = { class: "field" }, Mf = ["value"], Pf = { class: "sec" }, kf = {
  class: "tabs",
  role: "tablist"
}, Ef = ["aria-selected", "onClick"], Ff = { class: "tabbody" }, Of = {
  key: 1,
  class: "modgrid"
}, Df = /* @__PURE__ */ ma({
  __name: "PlaitsEditor",
  setup(e) {
    const a = ke(ia), t = se(() => a.values[w.engine]), l = se(() => In[t.value]), n = se(() => a.values[w.voiceMode] === 0), i = se(() => n.value ? a.values[w.voices] : 1), s = se(() => `${n.value ? `${a.values[w.voices]}-voice poly` : a.values[w.voiceMode] === 1 ? "Mono" : "Legato"} · ${l.value.short}`), u = se(() => St.some((V) => V.name === a.presetName.value)), r = [["matrix", "Matrix"], ["mod", "Mod Sources"], ["int", "Internals"]];
    function c(V) {
      if (!(V.metaKey || V.ctrlKey) || V.altKey) return;
      const m = V.key.toLowerCase(), p = m === "z" ? V.shiftKey ? "redo" : "undo" : m === "y" && V.ctrlKey && !V.metaKey ? "redo" : null;
      if (!p) return;
      const x = V.target;
      x && (x.tagName === "INPUT" || x.tagName === "TEXTAREA" || x.isContentEditable) || (V.preventDefault(), a.requestHistory(p));
    }
    function f(V) {
      const m = St[Number(V.target.value)];
      m && a.applyPreset(m);
    }
    return (V, m) => (L(), I("div", {
      class: "scroller",
      onKeydown: c
    }, [
      C("div", tf, [
        C("div", lf, [
          m[4] || (m[4] = C("span", {
            class: "onoff",
            "aria-hidden": "true"
          }, null, -1)),
          m[5] || (m[5] = C("h1", null, "Plaits", -1)),
          C("span", nf, J(s.value), 1),
          m[6] || (m[6] = C("span", { class: "sp" }, null, -1)),
          C("select", {
            "aria-label": "Patch",
            onChange: f
          }, [
            u.value ? Da("", !0) : (L(), I("option", sf, J(h(a).presetName.value), 1)),
            (L(!0), I(z, null, pe(h(St), (p, x) => (L(), I("option", {
              key: p.name,
              value: x,
              selected: p.name === h(a).presetName.value
            }, J(p.name), 9, uf))), 128))
          ], 32),
          C("span", rf, [
            (L(!0), I(z, null, pe(i.value, (p) => (L(), I("i", {
              key: p,
              class: Ca({ on: p <= h(a).activity.value })
            }, null, 2))), 128))
          ]),
          m[7] || (m[7] = C("span", { class: "lbl" }, "MIDI", -1)),
          K(_t, {
            id: h(w).midiMode,
            options: [[0, "MPE"], [1, "Standard"]]
          }, null, 8, ["id"]),
          h(a).history.value ? (L(), I(z, { key: 0 }, [
            C("button", {
              class: "pill",
              disabled: !h(a).history.value.canUndo,
              "aria-label": "Undo",
              title: h(a).history.value.undoLabel ? `Undo ${h(a).history.value.undoLabel}` : "Undo",
              onClick: m[0] || (m[0] = (p) => h(a).requestHistory("undo"))
            }, "↶", 8, of),
            C("button", {
              class: "pill",
              disabled: !h(a).history.value.canRedo,
              "aria-label": "Redo",
              title: h(a).history.value.redoLabel ? `Redo ${h(a).history.value.redoLabel}` : "Redo",
              onClick: m[1] || (m[1] = (p) => h(a).requestHistory("redo"))
            }, "↷", 8, ff)
          ], 64)) : Da("", !0),
          C("button", {
            class: "pill",
            onClick: m[2] || (m[2] = (p) => h(a).applyPreset(h(St)[0]))
          }, "Init")
        ]),
        C("div", df, [
          C("section", cf, [
            C("h2", null, [
              m[8] || (m[8] = C("span", null, "Engine", -1)),
              C("span", null, J(t.value) + " / 23", 1)
            ]),
            C("div", mf, [
              (L(!0), I(z, null, pe(h(af), (p) => (L(), I("div", {
                key: p.label,
                class: "bank"
              }, [
                C("span", Vf, J(p.label), 1),
                (L(!0), I(z, null, pe(p.engines, (x) => (L(), I("button", {
                  key: x,
                  class: "eb",
                  "aria-pressed": x === t.value,
                  title: `${x} · ${h(In)[x].short}`,
                  onClick: (_) => h(a).set(h(w).engine, x)
                }, J(x), 9, pf))), 128))
              ]))), 128))
            ]),
            C("div", {
              class: "engname",
              title: l.value.description
            }, [
              C("b", null, J(l.value.short), 1)
            ], 8, gf),
            C("div", hf, [
              K(ee, {
                id: h(w).harmonics,
                name: "Harmonics",
                sub: l.value.harmonics,
                size: "big",
                display: h(Ue),
                target: 1
              }, null, 8, ["id", "sub", "display"]),
              K(ee, {
                id: h(w).timbre,
                name: "Timbre",
                sub: l.value.timbre,
                size: "big",
                display: h(Ue),
                target: 2
              }, null, 8, ["id", "sub", "display"]),
              K(ee, {
                id: h(w).morph,
                name: "Morph",
                sub: l.value.morph,
                size: "big",
                display: h(Ue),
                target: 3
              }, null, 8, ["id", "sub", "display"])
            ]),
            C("div", xf, [
              K(ee, {
                id: h(w).coarse,
                name: "Coarse",
                display: h(Wr),
                target: 0,
                "ring-scale": 0.5
              }, null, 8, ["id", "display"]),
              K(ee, {
                id: h(w).fine,
                name: "Fine",
                display: h(Ur)
              }, null, 8, ["id", "display"]),
              K(ee, {
                id: h(w).outAux,
                name: "Out ⇄ Aux",
                display: h(Jr),
                target: 5,
                "ring-scale": 0.5
              }, null, 8, ["id", "display"]),
              K(ee, {
                id: h(w).level,
                name: "Level",
                display: h(Gr),
                target: 4
              }, null, 8, ["id", "display"])
            ])
          ]),
          C("section", vf, [
            m[13] || (m[13] = C("h2", null, "Voice", -1)),
            C("div", bf, [
              m[9] || (m[9] = C("span", { class: "lbl" }, "Note behaviour", -1)),
              K(_t, {
                id: h(w).noteMode,
                options: [[0, "Strike"], [1, "Drone"]]
              }, null, 8, ["id"])
            ]),
            C("div", yf, [
              m[10] || (m[10] = C("span", { class: "lbl" }, "Low-pass gate", -1)),
              K(_t, {
                id: h(w).lpgMode,
                options: [[0, "Vactrol"], [1, "Clean VCA"], [2, "Off"]]
              }, null, 8, ["id"])
            ]),
            C("div", _f, [
              K(ee, {
                id: h(w).lpgColour,
                name: "Colour",
                sub: "VCF → VCA",
                display: h(Ue),
                target: 7
              }, null, 8, ["id", "display"]),
              K(ee, {
                id: h(w).lpgDecay,
                name: "Decay",
                sub: "LPG tail",
                display: h(Ue),
                target: 8
              }, null, 8, ["id", "display"]),
              K(ee, {
                id: h(w).accent,
                name: "Accent",
                sub: "base",
                display: h(Ue),
                target: 6
              }, null, 8, ["id", "display"])
            ]),
            C("div", Sf, [
              m[11] || (m[11] = C("span", { class: "lbl" }, "Voicing", -1)),
              K(_t, {
                id: h(w).voiceMode,
                options: [[0, "Poly"], [1, "Mono"], [2, "Legato"]]
              }, null, 8, ["id"])
            ]),
            C("div", wf, [
              K($n, {
                id: h(w).voices,
                label: "Voices",
                disabled: !n.value
              }, null, 8, ["id", "disabled"]),
              K(ee, {
                id: h(w).glide,
                name: "Glide",
                curve: "pow",
                display: h(at)
              }, null, 8, ["id", "display"])
            ]),
            C("div", Cf, [
              K($n, {
                id: h(w).bendRange,
                label: "Bend range"
              }, null, 8, ["id"]),
              C("div", Af, [
                m[12] || (m[12] = C("span", { class: "lbl" }, "Tempo", -1)),
                C("input", {
                  class: "num",
                  type: "number",
                  min: "20",
                  max: "300",
                  step: "1",
                  value: h(a).values[h(w).tempo],
                  "aria-label": "Tempo",
                  onChange: m[3] || (m[3] = (p) => h(a).set(h(w).tempo, Number(p.target.value)))
                }, null, 40, Mf)
              ])
            ])
          ]),
          C("section", Pf, [
            C("div", kf, [
              (L(), I(z, null, pe(r, ([p, x]) => C("button", {
                key: p,
                role: "tab",
                "aria-selected": h(a).tab.value === p,
                onClick: (_) => h(a).tab.value = p
              }, J(x), 9, Ef)), 64))
            ]),
            C("div", Ff, [
              h(a).tab.value === "matrix" ? (L(), ut(zo, { key: 0 })) : h(a).tab.value === "mod" ? (L(), I("div", Of, [
                (L(), I(z, null, pe(["Amp", "Env 2", "Env 3"], (p, x) => K(xo, {
                  key: p,
                  index: x,
                  name: p
                }, null, 8, ["index", "name"])), 64)),
                (L(), I(z, null, pe([0, 1], (p) => K(Io, {
                  key: p,
                  index: p
                }, null, 8, ["index"])), 64))
              ])) : (L(), ut(Mo, { key: 2 }))
            ])
          ])
        ])
      ])
    ], 32));
  }
});
class Hn extends HTMLElement {
  constructor() {
    super();
    el(this, "app");
    el(this, "store", Qr({
      parameters: (t, l) => this.dispatchEvent(new CustomEvent("parameters-change", {
        detail: { changes: t, gesture: l },
        bubbles: !0,
        composed: !0
      })),
      history: (t) => this.dispatchEvent(new CustomEvent("history-request", {
        detail: { action: t },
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
    t.textContent = Rr;
    const l = document.createElement("div");
    this.shadowRoot.replaceChildren(t, l);
    const n = this.store;
    this.app = Dr({ render: () => lr(Df) }), this.app.provide(ia, n), this.app.mount(l);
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
  /** A host history's availability: shows undo/redo buttons in the title bar; null hides them. */
  set historyState(t) {
    this.store.history.value = t ? { ...t } : null;
  }
  get historyState() {
    return this.store.history.value;
  }
  /** Number of sounding voices, shown in the title bar. */
  set voiceActivity(t) {
    this.store.activity.value = t;
  }
  get voiceActivity() {
    return this.store.activity.value;
  }
}
function Rf() {
  const e = customElements.get("plaits-editor");
  return e || (customElements.define("plaits-editor", Hn), Hn);
}
export {
  Hn as PlaitsEditorElement,
  Rf as registerPlaitsEditor
};
