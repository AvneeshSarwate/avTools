var ss = Object.defineProperty;
var us = (e, a, t) => a in e ? ss(e, a, { enumerable: !0, configurable: !0, writable: !0, value: t }) : e[a] = t;
var el = (e, a, t) => us(e, typeof a != "symbol" ? a + "" : a, t);
/**
* @vue/shared v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Dl(e) {
  const a = /* @__PURE__ */ Object.create(null);
  for (const t of e.split(",")) a[t] = 1;
  return (t) => t in a;
}
const te = {}, _a = [], ze = () => {
}, Kn = () => !1, Nt = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Ht = (e) => e.startsWith("onUpdate:"), fe = Object.assign, Ol = (e, a) => {
  const t = e.indexOf(a);
  t > -1 && e.splice(t, 1);
}, rs = Object.prototype.hasOwnProperty, z = (e, a) => rs.call(e, a), B = Array.isArray, oa = (e) => Oa(e) === "[object Map]", kt = (e) => Oa(e) === "[object Set]", tn = (e) => Oa(e) === "[object Date]", W = (e) => typeof e == "function", ue = (e) => typeof e == "string", qe = (e) => typeof e == "symbol", X = (e) => e !== null && typeof e == "object", jn = (e) => (X(e) || W(e)) && W(e.then) && W(e.catch), Wn = Object.prototype.toString, Oa = (e) => Wn.call(e), os = (e) => Oa(e).slice(8, -1), Gn = (e) => Oa(e) === "[object Object]", Ll = (e) => ue(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Ua = /* @__PURE__ */ Dl(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), fs = 1e4, Kt = (e) => {
  let a = /* @__PURE__ */ Object.create(null), t = 0;
  return ((l) => {
    const n = a[l];
    return n !== void 0 ? n : (++t > fs && (a = /* @__PURE__ */ Object.create(null), t = 1), a[l] = e(l));
  });
}, ds = /-\w/g, Le = /* @__PURE__ */ Kt((e) => e.replace(ds, (a) => a.slice(1).toUpperCase())), cs = /\B([A-Z])/g, ma = /* @__PURE__ */ Kt(
  (e) => e.replace(cs, "-$1").toLowerCase()
), Un = /* @__PURE__ */ Kt((e) => e.charAt(0).toUpperCase() + e.slice(1)), al = /* @__PURE__ */ Kt((e) => e ? `on${Un(e)}` : ""), Ue = (e, a) => !Object.is(e, a), wt = (e, ...a) => {
  for (let t = 0; t < e.length; t++)
    e[t](...a);
}, zn = (e, a, t, l = !1) => {
  Object.defineProperty(e, a, {
    configurable: !0,
    enumerable: !1,
    writable: l,
    value: t
  });
}, Rl = (e) => {
  const a = parseFloat(e);
  return isNaN(a) ? e : a;
};
let ln;
const jt = () => ln || (ln = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Wt(e) {
  if (B(e)) {
    const a = {};
    for (let t = 0; t < e.length; t++) {
      const l = e[t], n = ue(l) ? gs(l) : Wt(l);
      if (n)
        for (const i in n)
          a[i] = n[i];
    }
    return a;
  } else if (ue(e) || X(e))
    return e;
}
const ms = /;(?![^(]*\))/g, Vs = /:([^]+)/, ps = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function gs(e) {
  const a = {};
  return e.replace(ps, (t) => t.startsWith("/*") ? "" : t).split(ms).forEach((t) => {
    if (t) {
      const l = t.split(Vs);
      l.length > 1 && (a[l[0].trim()] = l[1].trim());
    }
  }), a;
}
function fa(e) {
  let a = "";
  if (ue(e))
    a = e;
  else if (B(e))
    for (let t = 0; t < e.length; t++) {
      const l = fa(e[t]);
      l && (a += l + " ");
    }
  else if (X(e))
    for (const t in e)
      e[t] && (a += t + " ");
  return a.trim();
}
const hs = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", xs = /* @__PURE__ */ Dl(hs);
function qn(e) {
  return !!e || e === "";
}
function bs(e, a, t) {
  if (e.length !== a.length) return !1;
  let l = !0;
  for (let n = 0; l && n < e.length; n++)
    l = Gt(e[n], a[n], t);
  return l;
}
function nn(e, a, t) {
  if (e.size !== a.size) return !1;
  const l = Array.from(a), n = new Uint8Array(l.length);
  for (const i of e) {
    let s = -1;
    for (let u = 0; u < l.length; u++)
      if (!n[u] && Gt(i, l[u], t)) {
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
    return l && n ? nn(e, a, t) : !1;
  const i = Object.keys(e).length, s = Object.keys(a).length;
  if (i !== s)
    return !1;
  for (const u in e) {
    const r = z(e, u), c = z(a, u);
    if (r && !c || !r && c || !Gt(e[u], a[u], t))
      return !1;
  }
  return un(e) === un(a);
}
function sn(e, a, t, l) {
  t || (t = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [n, i] = t;
  if (n.has(e) || i.has(a))
    return n.get(e) === a && i.get(a) === e;
  n.set(e, a), i.set(a, e);
  const s = l(e, a, t);
  return n.delete(e), i.delete(a), s;
}
function Gt(e, a, t) {
  if (e === a) return !0;
  let l = tn(e), n = tn(a);
  return l || n ? l && n ? e.getTime() === a.getTime() : !1 : (l = qe(e), n = qe(a), l || n ? e === a : (l = B(e), n = B(a), l || n ? l && n ? sn(e, a, t, bs) : !1 : (l = X(e), n = X(a), l || n ? !l || !n ? !1 : sn(e, a, t, vs) : String(e) === String(a))));
}
function un(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Oa(e) : String(e);
}
const Jn = (e) => !!(e && e.__v_isRef === !0), Y = (e) => ue(e) ? e : e == null ? "" : B(e) || X(e) && (e.toString === Wn || !W(e.toString)) ? Jn(e) ? Y(e.value) : JSON.stringify(e, Yn, 2) : String(e), Yn = (e, a) => Jn(a) ? Yn(e, a.value) : oa(a) ? {
  [`Map(${a.size})`]: [...a.entries()].reduce(
    (t, [l, n], i) => (t[tl(l, i) + " =>"] = n, t),
    {}
  )
} : kt(a) ? {
  [`Set(${a.size})`]: [...a.values()].map((t) => tl(t))
} : qe(a) ? tl(a) : X(a) && !B(a) && !Gn(a) ? String(a) : a, tl = (e, a = "") => {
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
class ys {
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
function _s() {
  return Ve;
}
let ne;
const ll = /* @__PURE__ */ new WeakSet();
class Xn {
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
    this.flags |= 2, rn(this), ei(this);
    const a = ne, t = Re;
    ne = this, Re = !0;
    try {
      return this.fn();
    } finally {
      ai(this), ne = a, Re = t, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let a = this.deps; a; a = a.nextDep)
        Bl(a);
      this.deps = this.depsTail = void 0, rn(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? ll.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    vl(this) && this.run();
  }
  get dirty() {
    return vl(this);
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
function $l() {
  Qn++;
}
function Il() {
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
    l.version === -1 ? (l === t && (t = n), Bl(l), Ss(l)) : a = l, l.dep.activeLink = l.prevActiveLink, l.prevActiveLink = void 0, l = n;
  }
  e.deps = a, e.depsTail = t;
}
function vl(e) {
  for (let a = e.deps; a; a = a.nextDep)
    if (a.dep.version !== a.version || a.dep.computed && (ti(a.dep.computed) || a.dep.version !== a.version))
      return !0;
  return !!e._dirty;
}
function ti(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === tt) || (e.globalVersion = tt, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !vl(e))))
    return;
  e.flags |= 2;
  const a = e.dep, t = ne, l = Re;
  ne = e, Re = !0;
  try {
    ei(e);
    const n = e.fn(e._value);
    (a.version === 0 || Ue(n, e._value)) && (e.flags |= 128, e._value = n, a.version++);
  } catch (n) {
    throw a.version++, n;
  } finally {
    ne = t, Re = l, ai(e), e.flags &= -3;
  }
}
function Bl(e, a = !1) {
  const { dep: t, prevSub: l, nextSub: n } = e;
  if (l && (l.nextSub = n, e.prevSub = void 0), n && (n.prevSub = l, e.nextSub = void 0), t.subs === e && (t.subs = l, !l && t.computed)) {
    t.computed.flags &= -5;
    for (let i = t.computed.deps; i; i = i.nextDep)
      Bl(i, !0);
  }
  !a && !--t.sc && t.map && t.map.delete(t.key);
}
function Ss(e) {
  const { prevDep: a, nextDep: t } = e;
  a && (a.nextDep = t, e.prevDep = void 0), t && (t.prevDep = a, e.nextDep = void 0);
}
let Re = !0;
const li = [];
function Je() {
  li.push(Re), Re = !1;
}
function Ye() {
  const e = li.pop();
  Re = e === void 0 ? !0 : e;
}
function rn(e) {
  const { cleanup: a } = e;
  if (e.cleanup = void 0, a) {
    const t = ne;
    ne = void 0;
    try {
      a();
    } finally {
      ne = t;
    }
  }
}
let tt = 0;
class ws {
  constructor(a, t) {
    this.sub = a, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Nl {
  // TODO isolatedDeclarations "__v_skip"
  constructor(a) {
    this.computed = a, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(a) {
    if (!ne || !Re || ne === this.computed)
      return;
    let t = this.activeLink;
    if (t === void 0 || t.sub !== ne)
      t = this.activeLink = new ws(ne, this), ne.deps ? (t.prevDep = ne.depsTail, ne.depsTail.nextDep = t, ne.depsTail = t) : ne.deps = ne.depsTail = t, ni(t);
    else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
      const l = t.nextDep;
      l.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = l), t.prevDep = ne.depsTail, t.nextDep = void 0, ne.depsTail.nextDep = t, ne.depsTail = t, ne.deps === t && (ne.deps = l);
    }
    return t;
  }
  trigger(a) {
    this.version++, tt++, this.notify(a);
  }
  notify(a) {
    $l();
    try {
      for (let t = this.subs; t; t = t.prevSub)
        t.sub.notify() && t.sub.dep.notify();
    } finally {
      Il();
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
const yl = /* @__PURE__ */ new WeakMap(), wa = /* @__PURE__ */ Symbol(
  ""
), _l = /* @__PURE__ */ Symbol(
  ""
), lt = /* @__PURE__ */ Symbol(
  ""
);
function ge(e, a, t) {
  if (Re && ne) {
    let l = yl.get(e);
    l || yl.set(e, l = /* @__PURE__ */ new Map());
    let n = l.get(t);
    n || (l.set(t, n = new Nl()), n.map = l, n.key = t), n.track();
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
  if ($l(), a === "clear")
    s.forEach(u);
  else {
    const r = B(e), c = r && Ll(t);
    if (r && t === "length") {
      const f = Number(l);
      s.forEach((m, h) => {
        (h === "length" || h === lt || !qe(h) && h >= f) && u(m);
      });
    } else
      switch ((t !== void 0 || s.has(void 0)) && u(s.get(t)), c && u(s.get(lt)), a) {
        case "add":
          r ? c && u(s.get("length")) : (u(s.get(wa)), oa(e) && u(s.get(_l)));
          break;
        case "delete":
          r || (u(s.get(wa)), oa(e) && u(s.get(_l)));
          break;
        case "set":
          oa(e) && u(s.get(wa));
          break;
      }
  }
  Il();
}
function Ma(e) {
  const a = /* @__PURE__ */ J(e);
  return a === e || (ge(a, "iterate", lt), /* @__PURE__ */ Pe(e)) ? a : /* @__PURE__ */ Xe(e) ? /* @__PURE__ */ da(e) ? a.map((t) => ca(Ee(t))) : a.map(ca) : a.map(Ee);
}
function Ut(e) {
  return ge(e = /* @__PURE__ */ J(e), "iterate", lt), e;
}
function Ke(e, a) {
  return /* @__PURE__ */ Xe(e) ? ca(/* @__PURE__ */ da(e) ? Ee(a) : a) : Ee(a);
}
const Cs = {
  __proto__: null,
  [Symbol.iterator]() {
    return nl(this, Symbol.iterator, (e) => Ke(this, e));
  },
  concat(...e) {
    return Ma(this).concat(
      ...e.map((a) => B(a) ? Ma(a) : a)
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
    return fn(this, "reduce", e, a);
  },
  reduceRight(e, ...a) {
    return fn(this, "reduceRight", e, a);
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
  const l = Ut(e), n = l[a], i = n.call(l);
  if (l !== e && !/* @__PURE__ */ Pe(e)) {
    if (i[Symbol.toStringTag] === "Array Iterator") {
      const s = Object.create(Object.getPrototypeOf(i));
      return s.next = () => on(i.next(), t), n !== ii[a] && Object.defineProperties(s, {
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
    i._next = i.next, i.next = () => on(i._next(), t);
  }
  return i;
}
function on(e, a) {
  return e.done || (e.value = a(e.value)), e;
}
const ii = Array.prototype;
function Ze(e, a, t, l, n, i) {
  const s = Ut(e), u = s !== e && !/* @__PURE__ */ Pe(e), r = s[a];
  if (r !== ii[a]) {
    const m = r.apply(e, i);
    return u ? Ee(m) : m;
  }
  let c = t;
  s !== e && (u ? c = function(m, h) {
    return t.call(this, Ke(e, m), h, e);
  } : t.length > 2 && (c = function(m, h) {
    return t.call(this, m, h, e);
  }));
  const f = r.call(s, c, l);
  return u && n ? n(f) : f;
}
function fn(e, a, t, l) {
  const n = Ut(e), i = n !== e && !/* @__PURE__ */ Pe(e);
  let s = t, u = !1;
  n !== e && (i ? (u = l.length === 0, s = function(c, f, m) {
    return u && (u = !1, c = Ke(e, c)), t.call(this, c, Ke(e, f), m, e);
  }) : t.length > 3 && (s = function(c, f, m) {
    return t.call(this, c, f, m, e);
  }));
  const r = n[a](s, ...l);
  return u ? Ke(e, r) : r;
}
function il(e, a, t) {
  const l = /* @__PURE__ */ J(e);
  ge(l, "iterate", lt);
  const n = l[a](...t);
  return (n === -1 || n === !1) && /* @__PURE__ */ jl(t[0]) ? (t[0] = /* @__PURE__ */ J(t[0]), l[a](...t)) : n;
}
function Ia(e, a, t = []) {
  Je(), $l();
  const l = (/* @__PURE__ */ J(e))[a].apply(e, t);
  return Il(), Ye(), l;
}
const As = /* @__PURE__ */ Dl("__proto__,__v_isRef,__isVue"), si = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(qe)
);
function Ms(e) {
  qe(e) || (e = String(e));
  const a = /* @__PURE__ */ J(this);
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
      return l === (n ? i ? $s : di : i ? fi : oi).get(a) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(a) === Object.getPrototypeOf(l) ? a : void 0;
    const s = B(a);
    if (!n) {
      let r;
      if (s && (r = Cs[t]))
        return r;
      if (t === "hasOwnProperty")
        return Ms;
    }
    const u = Reflect.get(
      a,
      t,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ he(a) ? a : l
    );
    if ((qe(t) ? si.has(t) : As(t)) || (n || ge(a, "get", t), i))
      return u;
    if (/* @__PURE__ */ he(u)) {
      const r = s && Ll(t) ? u : u.value;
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
    const s = B(a) && Ll(t);
    if (!this._isShallow) {
      const c = /* @__PURE__ */ Xe(i);
      if (!/* @__PURE__ */ Pe(l) && !/* @__PURE__ */ Xe(l) && (i = /* @__PURE__ */ J(i), l = /* @__PURE__ */ J(l)), !s && /* @__PURE__ */ he(i) && !/* @__PURE__ */ he(l))
        return c || (i.value = l), !0;
    }
    const u = s ? Number(t) < a.length : z(a, t), r = Reflect.set(
      a,
      t,
      l,
      /* @__PURE__ */ he(a) ? a : n
    );
    return a === /* @__PURE__ */ J(n) && r && (u ? Ue(l, i) && ta(a, "set", t, l) : ta(a, "add", t, l)), r;
  }
  deleteProperty(a, t) {
    const l = z(a, t);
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
      B(a) ? "length" : wa
    ), Reflect.ownKeys(a);
  }
}
class Ps extends ui {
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
const ks = /* @__PURE__ */ new ri(), Es = /* @__PURE__ */ new Ps(), Ts = /* @__PURE__ */ new ri(!0);
const Sl = (e) => e, gt = (e) => Reflect.getPrototypeOf(e);
function Fs(e, a, t) {
  return function(...l) {
    const n = this.__v_raw, i = /* @__PURE__ */ J(n), s = oa(i), u = e === "entries" || e === Symbol.iterator && s, r = e === "keys" && s, c = n[e](...l), f = t ? Sl : a ? ca : Ee;
    return !a && ge(
      i,
      "iterate",
      r ? _l : wa
    ), fe(
      // inheriting all iterator properties
      Object.create(c),
      {
        // iterator protocol
        next() {
          const { value: m, done: h } = c.next();
          return h ? { value: m, done: h } : {
            value: u ? [f(m[0]), f(m[1])] : f(m),
            done: h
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
function Ds(e, a) {
  const t = {
    get(n) {
      const i = this.__v_raw, s = /* @__PURE__ */ J(i), u = /* @__PURE__ */ J(n);
      e || (Ue(n, u) && ge(s, "get", n), ge(s, "get", u));
      const { has: r } = gt(s), c = a ? Sl : e ? ca : Ee;
      if (r.call(s, n))
        return c(i.get(n));
      if (r.call(s, u))
        return c(i.get(u));
      i !== s && i.get(n);
    },
    get size() {
      const n = this.__v_raw;
      return !e && ge(/* @__PURE__ */ J(n), "iterate", wa), n.size;
    },
    has(n) {
      const i = this.__v_raw, s = /* @__PURE__ */ J(i), u = /* @__PURE__ */ J(n);
      return e || (Ue(n, u) && ge(s, "has", n), ge(s, "has", u)), n === u ? i.has(n) : i.has(n) || i.has(u);
    },
    forEach(n, i) {
      const s = this, u = s.__v_raw, r = /* @__PURE__ */ J(u), c = a ? Sl : e ? ca : Ee;
      return !e && ge(r, "iterate", wa), u.forEach((f, m) => n.call(i, c(f), c(m), s));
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
        const i = /* @__PURE__ */ J(this), s = gt(i), u = /* @__PURE__ */ J(n), r = !a && !/* @__PURE__ */ Pe(n) && !/* @__PURE__ */ Xe(n) ? u : n;
        return s.has.call(i, r) || Ue(n, r) && s.has.call(i, n) || Ue(u, r) && s.has.call(i, u) || (i.add(r), ta(i, "add", r, r)), this;
      },
      set(n, i) {
        !a && !/* @__PURE__ */ Pe(i) && !/* @__PURE__ */ Xe(i) && (i = /* @__PURE__ */ J(i));
        const s = /* @__PURE__ */ J(this), { has: u, get: r } = gt(s);
        let c = u.call(s, n);
        c || (n = /* @__PURE__ */ J(n), c = u.call(s, n));
        const f = r.call(s, n);
        return s.set(n, i), c ? Ue(i, f) && ta(s, "set", n, i) : ta(s, "add", n, i), this;
      },
      delete(n) {
        const i = /* @__PURE__ */ J(this), { has: s, get: u } = gt(i);
        let r = s.call(i, n);
        r || (n = /* @__PURE__ */ J(n), r = s.call(i, n)), u && u.call(i, n);
        const c = i.delete(n);
        return r && ta(i, "delete", n, void 0), c;
      },
      clear() {
        const n = /* @__PURE__ */ J(this), i = n.size !== 0, s = n.clear();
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
function Hl(e, a) {
  const t = Ds(e, a);
  return (l, n, i) => n === "__v_isReactive" ? !e : n === "__v_isReadonly" ? e : n === "__v_isShallow" ? a : n === "__v_raw" ? l : Reflect.get(
    z(t, n) && n in l ? t : l,
    n,
    i
  );
}
const Os = {
  get: /* @__PURE__ */ Hl(!1, !1)
}, Ls = {
  get: /* @__PURE__ */ Hl(!1, !0)
}, Rs = {
  get: /* @__PURE__ */ Hl(!0, !1)
};
const oi = /* @__PURE__ */ new WeakMap(), fi = /* @__PURE__ */ new WeakMap(), di = /* @__PURE__ */ new WeakMap(), $s = /* @__PURE__ */ new WeakMap();
function Is(e) {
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
  return /* @__PURE__ */ Xe(e) ? e : Kl(
    e,
    !1,
    ks,
    Os,
    oi
  );
}
// @__NO_SIDE_EFFECTS__
function Bs(e) {
  return Kl(
    e,
    !1,
    Ts,
    Ls,
    fi
  );
}
// @__NO_SIDE_EFFECTS__
function wl(e) {
  return Kl(
    e,
    !0,
    Es,
    Rs,
    di
  );
}
function Kl(e, a, t, l, n) {
  if (!X(e) || e.__v_raw && !(a && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const i = n.get(e);
  if (i)
    return i;
  const s = Is(os(e));
  if (s === 0)
    return e;
  const u = new Proxy(
    e,
    s === 2 ? l : t
  );
  return n.set(e, u), u;
}
// @__NO_SIDE_EFFECTS__
function da(e) {
  return /* @__PURE__ */ Xe(e) ? /* @__PURE__ */ da(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Xe(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Pe(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function jl(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function J(e) {
  const a = e && e.__v_raw;
  return a ? /* @__PURE__ */ J(a) : e;
}
function Ns(e) {
  return !z(e, "__v_skip") && Object.isExtensible(e) && zn(e, "__v_skip", !0), e;
}
const Ee = (e) => X(e) ? /* @__PURE__ */ zt(e) : e, ca = (e) => X(e) ? /* @__PURE__ */ wl(e) : e;
// @__NO_SIDE_EFFECTS__
function he(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Ae(e) {
  return Hs(e, !1);
}
function Hs(e, a) {
  return /* @__PURE__ */ he(e) ? e : new Ks(e, a);
}
class Ks {
  constructor(a, t) {
    this.dep = new Nl(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? a : /* @__PURE__ */ J(a), this._value = t ? a : Ee(a), this.__v_isShallow = t;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(a) {
    const t = this._rawValue, l = this.__v_isShallow || /* @__PURE__ */ Pe(a) || /* @__PURE__ */ Xe(a);
    a = l ? a : /* @__PURE__ */ J(a), Ue(a, t) && (this._rawValue = a, this._value = l ? a : Ee(a), this.dep.trigger());
  }
}
function g(e) {
  return /* @__PURE__ */ he(e) ? e.value : e;
}
const js = {
  get: (e, a, t) => a === "__v_raw" ? e : g(Reflect.get(e, a, t)),
  set: (e, a, t, l) => {
    const n = e[a];
    return /* @__PURE__ */ he(n) && !/* @__PURE__ */ he(t) ? (n.value = t, !0) : Reflect.set(e, a, t, l);
  }
};
function ci(e) {
  return /* @__PURE__ */ da(e) ? e : new Proxy(e, js);
}
class Ws {
  constructor(a, t, l) {
    this.fn = a, this.setter = t, this._value = void 0, this.dep = new Nl(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = tt - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = l;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    ne !== this)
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
function Gs(e, a, t = !1) {
  let l, n;
  return W(e) ? l = e : (l = e.get, n = e.set), new Ws(l, n, t);
}
const xt = {}, Et = /* @__PURE__ */ new WeakMap();
let ya;
function Us(e, a = !1, t = ya) {
  if (t) {
    let l = Et.get(t);
    l || Et.set(t, l = []), l.push(e);
  }
}
function zs(e, a, t = te) {
  const { immediate: l, deep: n, once: i, scheduler: s, augmentJob: u, call: r } = t, c = (D) => n ? D : /* @__PURE__ */ Pe(D) || n === !1 || n === 0 ? la(D, 1) : la(D);
  let f, m, h, S, M = !1, p = !1;
  if (/* @__PURE__ */ he(e) ? (m = () => e.value, M = /* @__PURE__ */ Pe(e)) : /* @__PURE__ */ da(e) ? (m = () => c(e), M = !0) : B(e) ? (p = !0, M = e.some((D) => /* @__PURE__ */ da(D) || /* @__PURE__ */ Pe(D)), m = () => e.map((D) => {
    if (/* @__PURE__ */ he(D))
      return D.value;
    if (/* @__PURE__ */ da(D))
      return c(D);
    if (W(D))
      return r ? r(D, 2) : D();
  })) : W(e) ? a ? m = r ? () => r(e, 2) : e : m = () => {
    if (h) {
      Je();
      try {
        h();
      } finally {
        Ye();
      }
    }
    const D = ya;
    ya = f;
    try {
      return r ? r(e, 3, [S]) : e(S);
    } finally {
      ya = D;
    }
  } : m = ze, a && n) {
    const D = m, G = n === !0 ? 1 / 0 : n;
    m = () => la(D(), G);
  }
  const w = _s(), x = () => {
    f.stop(), w && w.active && Ol(w.effects, f);
  };
  if (i && a) {
    const D = a;
    a = (...G) => {
      try {
        return D(...G);
      } finally {
        x();
      }
    };
  }
  let T = p ? new Array(e.length).fill(xt) : xt;
  const N = (D) => {
    if (!(!(f.flags & 1) || !f.dirty && !D))
      if (a) {
        const G = f.run();
        if (D || n || M || (p ? G.some((_e, O) => Ue(_e, T[O])) : Ue(G, T))) {
          const _e = ya;
          Je();
          try {
            h && h(), ya = f;
            const O = [
              G,
              // pass undefined as the old value when it's changed for the first time
              T === xt ? void 0 : p && T[0] === xt ? [] : T,
              S
            ];
            T = G, r ? r(a, 3, O) : (
              // @ts-expect-error
              a(...O)
            );
          } finally {
            ya = _e, Ye();
          }
        }
      } else
        f.run();
  };
  return u && u(N), f = new Xn(m), f.scheduler = s ? () => s(N, !1) : N, S = (D) => Us(D, !1, f), h = f.onStop = () => {
    const D = Et.get(f);
    if (D) {
      if (r)
        r(D, 4);
      else
        for (const G of D) G();
      Et.delete(f);
    }
  }, a ? l ? N(!0) : T = f.run() : s ? s(N.bind(null, !0), !0) : f.run(), x.pause = f.pause.bind(f), x.resume = f.resume.bind(f), x.stop = x, x;
}
function la(e, a = 1 / 0, t) {
  if (a <= 0 || !X(e) || e.__v_skip || (t = t || /* @__PURE__ */ new Map(), (t.get(e) || 0) >= a))
    return e;
  if (t.set(e, a), a--, /* @__PURE__ */ he(e))
    la(e.value, a, t);
  else if (B(e))
    for (let l = 0; l < e.length; l++)
      la(e[l], a, t);
  else if (kt(e) || oa(e))
    e.forEach((l) => {
      la(l, a, t);
    });
  else if (Gn(e)) {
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
  if (B(e)) {
    const n = [];
    for (let i = 0; i < e.length; i++)
      n.push($e(e[i], a, t, l));
    return n;
  }
}
function qt(e, a, t, l = !0, n = !1) {
  const i = a ? a.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: u } = a && a.appContext.config || te;
  if (a) {
    let r = a.parent;
    const c = a.proxy, f = `https://vuejs.org/error-reference/#runtime-${t}`;
    for (; r; ) {
      const m = r.ec;
      if (m && !r.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!n || r.scope.active)) {
        for (let h = 0; h < m.length; h++)
          if (m[h](e, c, f) === !1)
            return;
      }
      r = r.parent;
    }
    if (s) {
      Je(), dt(s, null, 10, [
        e,
        c,
        f
      ]), Ye();
      return;
    }
  }
  qs(e, t, i, l, u);
}
function qs(e, a, t, l = !0, n = !1) {
  if (n)
    throw e;
  console.error(e);
}
const ve = [];
let Oe = -1;
const je = [];
let ra = null, ka = 0;
const mi = /* @__PURE__ */ Promise.resolve();
let Tt = null;
function Wl(e) {
  const a = Tt || mi;
  return e ? a.then(this ? e.bind(this) : e) : a;
}
function Js(e) {
  let a = Oe + 1, t = ve.length;
  for (; a < t; ) {
    const l = a + t >>> 1, n = ve[l], i = nt(n);
    i < e || i === e && n.flags & 2 ? a = l + 1 : t = l;
  }
  return a;
}
function Gl(e) {
  if (!(e.flags & 1)) {
    const a = nt(e), t = ve[ve.length - 1];
    !t || // fast path when the job id is larger than the tail
    !(e.flags & 2) && a >= nt(t) ? ve.push(e) : ve.splice(Js(a), 0, e), e.flags |= 1, Vi();
  }
}
function Vi() {
  Tt || (Tt = mi.then(hi));
}
function Ys(e) {
  if (!B(e))
    ra && e.id === -1 ? ra.splice(ka + 1, 0, e) : e.flags & 1 || (je.push(e), e.flags |= 1);
  else
    for (let a = 0; a < e.length; a++)
      je.push(e[a]);
  Vi();
}
function pi(e, a, t, l = Oe + 1) {
  for (; l < ve.length; l++) {
    const n = ve[l];
    if (n && n.flags & 2) {
      if (e && n.id !== e.uid || a !== void 0 && !(n.id >= a))
        continue;
      ve.splice(l, 1), l = e ? l - 1 : Oe, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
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
    for (Oe = 0; Oe < ve.length; Oe++) {
      const a = ve[Oe];
      a && !(a.flags & 8) && (a.flags & 4 && (a.flags &= -2), dt(
        a,
        a.i,
        a.i ? 15 : 14
      ), a.flags & 4 || (a.flags &= -2));
    }
  } finally {
    for (; Oe < ve.length; Oe++) {
      const a = ve[Oe];
      a && (a.flags &= -2);
    }
    Oe = -1, ve.length = 0, gi(), Tt = null, (ve.length || je.length) && hi();
  }
}
let Me = null, xi = null;
function Ft(e) {
  const a = Me;
  return Me = e, xi = e && e.type.__scopeId || null, a;
}
function Qs(e, a = Me, t) {
  if (!a || e._n)
    return e;
  const l = (...n) => {
    l._d && Lt(-1);
    const i = Ft(a), s = Ca.length;
    let u;
    try {
      u = e(...n);
    } finally {
      for (let r = Ca.length; r > s; r--) Ki();
      Ft(i), l._d && Lt(1);
    }
    return u;
  };
  return l._n = !0, l._c = !0, l._d = !0, l;
}
function bi(e, a) {
  if (Me === null)
    return e;
  const t = Qt(Me), l = e.dirs || (e.dirs = []);
  for (let n = 0; n < a.length; n++) {
    let [i, s, u, r = te] = a[n];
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
function ba(e, a, t, l) {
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
    ]), Ye());
  }
}
function Zs(e, a) {
  if (ye) {
    let t = ye.provides;
    const l = ye.parent && ye.parent.provides;
    l === t && (t = ye.provides = Object.create(l)), t[e] = a;
  }
}
function ke(e, a, t = !1) {
  const l = Qu();
  if (l || Ta) {
    let n = Ta ? Ta._context.provides : l ? l.parent == null || l.ce ? l.vnode.appContext && l.vnode.appContext.provides : l.parent.provides : void 0;
    if (n && e in n)
      return n[e];
    if (arguments.length > 1)
      return t && W(a) ? a.call(l && l.proxy) : a;
  }
}
const eu = /* @__PURE__ */ Symbol.for("v-scx"), au = () => ke(eu);
function ul(e, a, t) {
  return vi(e, a, t);
}
function vi(e, a, t = te) {
  const { immediate: l, deep: n, flush: i, once: s } = t, u = fe({}, t), r = a && l || !a && i !== "post";
  let c;
  if (ft) {
    if (i === "sync") {
      const S = au();
      c = S.__watcherHandles || (S.__watcherHandles = []);
    } else if (!r) {
      const S = () => {
      };
      return S.stop = ze, S.resume = ze, S.pause = ze, S;
    }
  }
  const f = ye;
  u.call = (S, M, p) => $e(S, f, M, p);
  let m = !1;
  i === "post" ? u.scheduler = (S) => {
    S.i = f, be(S, f && f.suspense);
  } : i !== "sync" && (m = !0, u.scheduler = (S, M) => {
    M ? S() : Gl(S);
  }), u.augmentJob = (S) => {
    a && (S.flags |= 4), m && (S.flags |= 2, f && (S.id = f.uid, S.i = f));
  };
  const h = zs(e, a, u);
  return ft && (c ? c.push(h) : r && h()), h;
}
function tu(e, a, t) {
  const l = this.proxy, n = ue(e) ? e.includes(".") ? yi(l, e) : () => l[e] : e.bind(l, l);
  let i;
  W(a) ? i = a : (i = a.handler, t = a);
  const s = ct(this), u = vi(n, i.bind(l), t);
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
const lu = /* @__PURE__ */ Symbol("_vte"), Jt = (e) => e.__isTeleport, rl = /* @__PURE__ */ Symbol("_leaveCb");
function nu(e) {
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
    return Jt(e.type) && e.children ? nu(e.children) : e;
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
  } else if (e.transition = a, e.type === q && B(e.children)) {
    const t = ki(e.children, !1);
    t && Ja(t, a);
  }
}
function Cl(e) {
  if (e.component)
    return Cl(e.component.subTree);
  if (e.type === q) {
    const a = B(e.children) && ki(e.children, !1);
    return a ? Cl(a) : void 0;
  }
  if (e.type !== Ie)
    return e;
}
// @__NO_SIDE_EFFECTS__
function Va(e, a) {
  return W(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    fe({ name: e.name }, a, { setup: e })
  ) : e;
}
function Si(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function dn(e, a) {
  let t;
  return !!((t = Object.getOwnPropertyDescriptor(e, a)) && !t.configurable);
}
const Dt = /* @__PURE__ */ new WeakMap();
function Ya(e, a, t, l, n = !1) {
  if (B(e)) {
    e.forEach(
      (p, w) => Ya(
        p,
        a && (B(a) ? a[w] : a),
        t,
        l,
        n
      )
    );
    return;
  }
  if (Xa(l) && !n) {
    l.shapeFlag & 512 && l.type.__asyncResolved && l.component.subTree.component && Ya(e, a, t, l.component.subTree);
    return;
  }
  const i = l.shapeFlag & 4 ? Qt(l.component) : l.el, s = n ? null : i, { i: u, r } = e, c = a && a.r, f = u.refs === te ? u.refs = {} : u.refs, m = u.setupState, h = /* @__PURE__ */ J(m), S = m === te ? Kn : (p) => dn(f, p) ? !1 : z(h, p), M = (p, w) => !(w && dn(f, w));
  if (c != null && c !== r) {
    if (cn(a), ue(c))
      f[c] = null, S(c) && (m[c] = null);
    else if (/* @__PURE__ */ he(c)) {
      const p = a;
      M(c, p.k) && (c.value = null), p.k && (f[p.k] = null);
    }
  }
  if (W(r))
    dt(r, u, 12, [s, f]);
  else {
    const p = ue(r), w = /* @__PURE__ */ he(r);
    if (p || w) {
      const x = () => {
        if (e.f) {
          const T = p ? S(r) ? m[r] : f[r] : M() || !e.k ? r.value : f[e.k];
          if (n)
            B(T) && Ol(T, i);
          else if (B(T))
            T.includes(i) || T.push(i);
          else if (p)
            f[r] = [i], S(r) && (m[r] = f[r]);
          else {
            const N = [i];
            M(r, e.k) && (r.value = N), e.k && (f[e.k] = N);
          }
        } else p ? (f[r] = s, S(r) && (m[r] = s)) : w && (M(r, e.k) && (r.value = s), e.k && (f[e.k] = s));
      };
      if (s) {
        const T = () => {
          x(), Dt.delete(e);
        };
        T.id = -1, Dt.set(e, T), be(T, t);
      } else
        cn(e), x();
    }
  }
}
function cn(e) {
  const a = Dt.get(e);
  a && (a.flags |= 8, Dt.delete(e));
}
jt().requestIdleCallback;
jt().cancelIdleCallback;
const Xa = (e) => !!e.type.__asyncLoader, Ul = (e) => e.type.__isKeepAlive;
function iu(e, a) {
  wi(e, "a", a);
}
function su(e, a) {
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
      Ul(n.parent.vnode) && uu(l, a, t, n), n = n.parent;
  }
}
function uu(e, a, t, l) {
  const n = it(
    a,
    e,
    l,
    !0
    /* prepend */
  ), i = it(
    "um",
    () => Ol(l[a], n),
    t
  );
  i.flags = 16;
}
function it(e, a, t = ye, l = !1) {
  if (t) {
    const n = t[e] || (t[e] = []), i = a.__weh || (a.__weh = (...s) => {
      Je();
      const u = ct(t), r = $e(a, t, e, s);
      return u(), Ye(), r;
    });
    return l ? n.unshift(i) : n.push(i), i;
  }
}
const na = (e) => (a, t = ye) => {
  (!ft || e === "sp") && it(e, (...l) => a(...l), t);
}, ru = na("bm"), ou = na("m"), fu = na(
  "bu"
), du = na("u"), cu = na(
  "bum"
), mu = na("um"), Vu = na(
  "sp"
), pu = na("rtg"), gu = na("rtc");
function hu(e, a = ye) {
  it("ec", e, a);
}
const xu = /* @__PURE__ */ Symbol.for("v-ndc");
function pe(e, a, t, l) {
  let n;
  const i = t, s = B(e);
  if (s || ue(e)) {
    const u = s && /* @__PURE__ */ da(e);
    let r = !1, c = !1;
    u && (r = !/* @__PURE__ */ Pe(e), c = /* @__PURE__ */ Xe(e), e = Ut(e)), n = new Array(e.length);
    for (let f = 0, m = e.length; f < m; f++)
      n[f] = a(
        r ? c ? ca(Ee(e[f])) : Ee(e[f]) : e[f],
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
      Gl(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Wl.bind(e.proxy)),
    $watch: (e) => tu.bind(e)
  })
), ol = (e, a) => e !== te && !e.__isScriptSetup && z(e, a), bu = {
  get({ _: e }, a) {
    if (a === "__v_skip")
      return !0;
    const { ctx: t, setupState: l, data: n, props: i, accessCache: s, type: u, appContext: r } = e;
    if (a[0] !== "$") {
      const h = s[a];
      if (h !== void 0)
        switch (h) {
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
        if (n !== te && z(n, a))
          return s[a] = 2, n[a];
        if (z(i, a))
          return s[a] = 3, i[a];
        if (t !== te && z(t, a))
          return s[a] = 4, t[a];
        Ml && (s[a] = 0);
      }
    }
    const c = Qa[a];
    let f, m;
    if (c)
      return a === "$attrs" && ge(e.attrs, "get", ""), c(e);
    if (
      // css module (injected by vue-loader)
      (f = u.__cssModules) && (f = f[a])
    )
      return f;
    if (t !== te && z(t, a))
      return s[a] = 4, t[a];
    if (
      // global properties
      m = r.config.globalProperties, z(m, a)
    )
      return m[a];
  },
  set({ _: e }, a, t) {
    const { data: l, setupState: n, ctx: i } = e;
    return ol(n, a) ? (n[a] = t, !0) : l !== te && z(l, a) ? (l[a] = t, !0) : z(e.props, a) || a[0] === "$" && a.slice(1) in e ? !1 : (i[a] = t, !0);
  },
  has({
    _: { data: e, setupState: a, accessCache: t, ctx: l, appContext: n, props: i, type: s }
  }, u) {
    let r;
    return !!(t[u] || e !== te && u[0] !== "$" && z(e, u) || ol(a, u) || z(i, u) || z(l, u) || z(Qa, u) || z(n.config.globalProperties, u) || (r = s.__cssModules) && r[u]);
  },
  defineProperty(e, a, t) {
    return t.get != null ? e._.accessCache[a] = 0 : z(t, "value") && this.set(e, a, t.value, null), Reflect.defineProperty(e, a, t);
  }
};
function mn(e) {
  return B(e) ? e.reduce(
    (a, t) => (a[t] = null, a),
    {}
  ) : e;
}
let Ml = !0;
function vu(e) {
  const a = Ai(e), t = e.proxy, l = e.ctx;
  Ml = !1, a.beforeCreate && Vn(a.beforeCreate, e, "bc");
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
    beforeMount: m,
    mounted: h,
    beforeUpdate: S,
    updated: M,
    activated: p,
    deactivated: w,
    beforeDestroy: x,
    beforeUnmount: T,
    destroyed: N,
    unmounted: D,
    render: G,
    renderTracked: _e,
    renderTriggered: O,
    errorCaptured: j,
    serverPrefetch: se,
    // public API
    expose: sa,
    inheritAttrs: pa,
    // assets
    components: ga,
    directives: Aa,
    filters: La
  } = a;
  if (c && yu(c, l, null), s)
    for (const Z in s) {
      const le = s[Z];
      W(le) && (l[Z] = le.bind(t));
    }
  if (n) {
    const Z = n.call(t, t);
    X(Z) && (e.data = /* @__PURE__ */ zt(Z));
  }
  if (Ml = !0, i)
    for (const Z in i) {
      const le = i[Z], ha = W(le) ? le.bind(t, t) : W(le.get) ? le.get.bind(t, t) : ze, Vt = !W(le) && W(le.set) ? le.set.bind(t) : ze, xa = ie({
        get: ha,
        set: Vt
      });
      Object.defineProperty(l, Z, {
        enumerable: !0,
        configurable: !0,
        get: () => xa.value,
        set: (Fe) => xa.value = Fe
      });
    }
  if (u)
    for (const Z in u)
      Ci(u[Z], l, t, Z);
  if (r) {
    const Z = W(r) ? r.call(t) : r;
    Reflect.ownKeys(Z).forEach((le) => {
      Zs(le, Z[le]);
    });
  }
  f && Vn(f, e, "c");
  function de(Z, le) {
    B(le) ? le.forEach((ha) => Z(ha.bind(t))) : le && Z(le.bind(t));
  }
  if (de(ru, m), de(ou, h), de(fu, S), de(du, M), de(iu, p), de(su, w), de(hu, j), de(gu, _e), de(pu, O), de(cu, T), de(mu, D), de(Vu, se), B(sa))
    if (sa.length) {
      const Z = e.exposed || (e.exposed = {});
      sa.forEach((le) => {
        Object.defineProperty(Z, le, {
          get: () => t[le],
          set: (ha) => t[le] = ha,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  G && e.render === ze && (e.render = G), pa != null && (e.inheritAttrs = pa), ga && (e.components = ga), Aa && (e.directives = Aa), se && Si(e);
}
function yu(e, a, t = ze) {
  B(e) && (e = Pl(e));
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
function Vn(e, a, t) {
  $e(
    B(e) ? e.map((l) => l.bind(a.proxy)) : e.bind(a.proxy),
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
    if (B(e))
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
    (c) => Ot(r, c, s, !0)
  ), Ot(r, a, s)), X(a) && i.set(a, r), r;
}
function Ot(e, a, t, l = !1) {
  const { mixins: n, extends: i } = a;
  i && Ot(e, i, t, !0), n && n.forEach(
    (s) => Ot(e, s, t, !0)
  );
  for (const s in a)
    if (!(l && s === "expose")) {
      const u = _u[s] || t && t[s];
      e[s] = u ? u(e[s], a[s]) : a[s];
    }
  return e;
}
const _u = {
  data: pn,
  props: gn,
  emits: gn,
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
  watch: wu,
  // provide / inject
  provide: pn,
  inject: Su
};
function pn(e, a) {
  return a ? e ? function() {
    return fe(
      W(e) ? e.call(this, this) : e,
      W(a) ? a.call(this, this) : a
    );
  } : a : e;
}
function Su(e, a) {
  return ja(Pl(e), Pl(a));
}
function Pl(e) {
  if (B(e)) {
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
function gn(e, a) {
  return e ? B(e) && B(a) ? [.../* @__PURE__ */ new Set([...e, ...a])] : fe(
    /* @__PURE__ */ Object.create(null),
    mn(e),
    mn(a ?? {})
  ) : a;
}
function wu(e, a) {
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
let Cu = 0;
function Au(e, a) {
  return function(l, n = null) {
    W(l) || (l = fe({}, l)), n != null && !X(n) && (n = null);
    const i = Mi(), s = /* @__PURE__ */ new WeakSet(), u = [];
    let r = !1;
    const c = i.app = {
      _uid: Cu++,
      _component: l,
      _props: n,
      _container: null,
      _context: i,
      _instance: null,
      version: ir,
      get config() {
        return i.config;
      },
      set config(f) {
      },
      use(f, ...m) {
        return s.has(f) || (f && W(f.install) ? (s.add(f), f.install(c, ...m)) : W(f) && (s.add(f), f(c, ...m))), c;
      },
      mixin(f) {
        return i.mixins.includes(f) || i.mixins.push(f), c;
      },
      component(f, m) {
        return m ? (i.components[f] = m, c) : i.components[f];
      },
      directive(f, m) {
        return m ? (i.directives[f] = m, c) : i.directives[f];
      },
      mount(f, m, h) {
        if (!r) {
          const S = c._ceVNode || K(l, n);
          return S.appContext = i, h === !0 ? h = "svg" : h === !1 && (h = void 0), e(S, f, h), r = !0, c._container = f, f.__vue_app__ = c, Qt(S.component);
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
      provide(f, m) {
        return i.provides[f] = m, c;
      },
      runWithContext(f) {
        const m = Ta;
        Ta = c;
        try {
          return f();
        } finally {
          Ta = m;
        }
      }
    };
    return c;
  };
}
let Ta = null;
const Mu = (e, a) => a === "modelValue" || a === "model-value" ? e.modelModifiers : e[`${a}Modifiers`] || e[`${Le(a)}Modifiers`] || e[`${ma(a)}Modifiers`];
function Pu(e, a, ...t) {
  if (e.isUnmounted) return;
  const l = e.vnode.props || te;
  let n = t;
  const i = a.startsWith("update:"), s = i && Mu(l, a.slice(7));
  s && (s.trim && (n = t.map((f) => ue(f) ? f.trim() : f)), s.number && (n = n.map(Rl)));
  let u, r = l[u = al(a)] || // also try camelCase event handler (#2249)
  l[u = al(Le(a))];
  !r && i && (r = l[u = al(ma(a))]), r && $e(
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
const ku = /* @__PURE__ */ new WeakMap();
function Pi(e, a, t = !1) {
  const l = t ? ku : a.emitsCache, n = l.get(e);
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
  return !i && !u ? (X(e) && l.set(e, null), null) : (B(i) ? i.forEach((r) => s[r] = null) : fe(s, i), X(e) && l.set(e, s), s);
}
function Yt(e, a) {
  return !e || !Nt(a) ? !1 : (a = a.slice(2), a = a === "Once" ? a : a.replace(/Once$/, ""), z(e, a[0].toLowerCase() + a.slice(1)) || z(e, ma(a)) || z(e, a));
}
function hn(e) {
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
    props: m,
    data: h,
    setupState: S,
    ctx: M,
    inheritAttrs: p
  } = e, w = Ft(e);
  let x, T;
  try {
    if (t.shapeFlag & 4) {
      const D = n || l, G = D;
      x = We(
        c.call(
          G,
          D,
          f,
          m,
          S,
          h,
          M
        )
      ), T = u;
    } else {
      const D = a;
      x = We(
        D.length > 1 ? D(
          m,
          { attrs: u, slots: s, emit: r }
        ) : D(
          m,
          null
        )
      ), T = a.props ? u : Eu(u);
    }
  } catch (D) {
    Ca.length = 0, qt(D, e, 1), x = K(Ie);
  }
  let N = x;
  if (T && p !== !1) {
    const D = Object.keys(T), { shapeFlag: G } = N;
    D.length && G & 7 && (i && D.some(Ht) && (T = Tu(
      T,
      i
    )), N = Fa(N, T, !1, !0));
  }
  if (t.dirs && (N = Fa(N, null, !1, !0), N.dirs = N.dirs ? N.dirs.concat(t.dirs) : t.dirs), t.transition) {
    const D = Jt(N.type) && _i(N) || N;
    Ja(D, t.transition);
  }
  return x = N, Ft(w), x;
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
const Eu = (e) => {
  let a;
  for (const t in e)
    (t === "class" || t === "style" || Nt(t)) && ((a || (a = {}))[t] = e[t]);
  return a;
}, Tu = (e, a) => {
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
      return l ? xn(l, s, c) : !!s;
    if (r & 8) {
      const f = a.dynamicProps;
      for (let m = 0; m < f.length; m++) {
        const h = f[m];
        if (Ei(s, l, h) && !Yt(c, h))
          return !0;
      }
    }
  } else
    return (n || u) && (!u || !u.$stable) ? !0 : l === s ? !1 : l ? s ? xn(l, s, c) : !0 : !!s;
  return !1;
}
function xn(e, a, t) {
  const l = Object.keys(a);
  if (l.length !== Object.keys(e).length)
    return !0;
  for (let n = 0; n < l.length; n++) {
    const i = l[n];
    if (!z(e, i) || Ei(a, e, i) && !Yt(t, i))
      return !0;
  }
  return !1;
}
function Ei(e, a, t) {
  const l = e[t], n = a[t];
  return t === "style" && X(l) && X(n) ? !Gt(l, n) : l !== n;
}
function Du({ vnode: e, parent: a, suspense: t }, l) {
  for (; a; ) {
    const n = a.subTree;
    if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = l, e = n), n === e)
      (e = a.vnode).el = l, a = a.parent;
    else
      break;
  }
  t && t.activeBranch === e && (t.vnode.el = l);
}
const Ti = {}, Fi = () => Object.create(Ti), Di = (e) => Object.getPrototypeOf(e) === Ti;
function Ou(e, a, t, l = !1) {
  const n = {}, i = Fi();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Oi(e, a, n, i);
  for (const s in e.propsOptions[0])
    s in n || (n[s] = void 0);
  t ? e.props = l ? n : /* @__PURE__ */ Bs(n) : e.type.props ? e.props = n : e.props = i, e.attrs = i;
}
function Lu(e, a, t, l) {
  const {
    props: n,
    attrs: i,
    vnode: { patchFlag: s }
  } = e, u = /* @__PURE__ */ J(n), [r] = e.propsOptions;
  let c = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (l || s > 0) && !(s & 16)
  ) {
    if (s & 8) {
      const f = e.vnode.dynamicProps;
      for (let m = 0; m < f.length; m++) {
        let h = f[m];
        if (Yt(e.emitsOptions, h))
          continue;
        const S = a[h];
        if (r)
          if (z(i, h))
            S !== i[h] && (i[h] = S, c = !0);
          else {
            const M = Le(h);
            n[M] = kl(
              r,
              u,
              M,
              S,
              e,
              !1
            );
          }
        else
          S !== i[h] && (i[h] = S, c = !0);
      }
    }
  } else {
    Oi(e, a, n, i) && (c = !0);
    let f;
    for (const m in u)
      (!a || // for camelCase
      !z(a, m) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((f = ma(m)) === m || !z(a, f))) && (r ? t && // for camelCase
      (t[m] !== void 0 || // for kebab-case
      t[f] !== void 0) && (n[m] = kl(
        r,
        u,
        m,
        void 0,
        e,
        !0
      )) : delete n[m]);
    if (i !== u)
      for (const m in i)
        (!a || !z(a, m)) && (delete i[m], c = !0);
  }
  c && ta(e.attrs, "set", "");
}
function Oi(e, a, t, l) {
  const [n, i] = e.propsOptions;
  let s = !1, u;
  if (a)
    for (let r in a) {
      if (Ua(r))
        continue;
      const c = a[r];
      let f;
      n && z(n, f = Le(r)) ? !i || !i.includes(f) ? t[f] = c : (u || (u = {}))[f] = c : Yt(e.emitsOptions, r) || (!(r in l) || c !== l[r]) && (l[r] = c, s = !0);
    }
  if (i) {
    const r = /* @__PURE__ */ J(t), c = u || te;
    for (let f = 0; f < i.length; f++) {
      const m = i[f];
      t[m] = kl(
        n,
        r,
        m,
        c[m],
        e,
        !z(c, m)
      );
    }
  }
  return s;
}
function kl(e, a, t, l, n, i) {
  const s = e[t];
  if (s != null) {
    const u = z(s, "default");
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
    ] && (l === "" || l === ma(t)) && (l = !0));
  }
  return l;
}
const Ru = /* @__PURE__ */ new WeakMap();
function Li(e, a, t = !1) {
  const l = t ? Ru : a.propsCache, n = l.get(e);
  if (n)
    return n;
  const i = e.props, s = {}, u = [];
  let r = !1;
  if (!W(e)) {
    const f = (m) => {
      r = !0;
      const [h, S] = Li(m, a, !0);
      fe(s, h), S && u.push(...S);
    };
    !t && a.mixins.length && a.mixins.forEach(f), e.extends && f(e.extends), e.mixins && e.mixins.forEach(f);
  }
  if (!i && !r)
    return X(e) && l.set(e, _a), _a;
  if (B(i))
    for (let f = 0; f < i.length; f++) {
      const m = Le(i[f]);
      bn(m) && (s[m] = te);
    }
  else if (i)
    for (const f in i) {
      const m = Le(f);
      if (bn(m)) {
        const h = i[f], S = s[m] = B(h) || W(h) ? { type: h } : fe({}, h), M = S.type;
        let p = !1, w = !0;
        if (B(M))
          for (let x = 0; x < M.length; ++x) {
            const T = M[x], N = W(T) && T.name;
            if (N === "Boolean") {
              p = !0;
              break;
            } else N === "String" && (w = !1);
          }
        else
          p = W(M) && M.name === "Boolean";
        S[
          0
          /* shouldCast */
        ] = p, S[
          1
          /* shouldCastTrue */
        ] = w, (p || z(S, "default")) && u.push(m);
      }
    }
  const c = [s, u];
  return X(e) && l.set(e, c), c;
}
function bn(e) {
  return e[0] !== "$" && !Ua(e);
}
const zl = (e) => e === "_" || e === "_ctx" || e === "$stable", ql = (e) => B(e) ? e.map(We) : [We(e)], $u = (e, a, t) => {
  if (a._n)
    return a;
  const l = Qs((...n) => ql(a(...n)), t);
  return l._c = !1, l;
}, Ri = (e, a, t) => {
  const l = e._ctx;
  for (const n in e) {
    if (zl(n)) continue;
    const i = e[n];
    if (W(i))
      a[n] = $u(n, i, l);
    else if (i != null) {
      const s = ql(i);
      a[n] = () => s;
    }
  }
}, $i = (e, a) => {
  const t = ql(a);
  e.slots.default = () => t;
}, Ii = (e, a, t) => {
  for (const l in a)
    (t || !zl(l)) && (e[l] = a[l]);
}, Iu = (e, a, t) => {
  const l = e.slots = Fi();
  if (e.vnode.shapeFlag & 32) {
    const n = a._;
    n ? (Ii(l, a, t), t && zn(l, "_", n, !0)) : Ri(a, l);
  } else a && $i(e, a);
}, Bu = (e, a, t) => {
  const { vnode: l, slots: n } = e;
  let i = !0, s = te;
  if (l.shapeFlag & 32) {
    const u = a._;
    u ? t && u === 1 ? i = !1 : Ii(n, a, t) : (i = !a.$stable, Ri(a, n)), s = a;
  } else a && ($i(e, a), s = { default: 1 });
  if (i)
    for (const u in n)
      !zl(u) && s[u] == null && delete n[u];
}, be = Gu;
function Nu(e) {
  return Hu(e);
}
function Hu(e, a) {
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
    parentNode: m,
    nextSibling: h,
    setScopeId: S = ze,
    insertStaticContent: M
  } = e, p = (o, d, V, C = null, b = null, y = null, E = void 0, k = null, P = !!d.dynamicChildren) => {
    if (o === d)
      return;
    o && !Ba(o, d) && (C = pt(o), Fe(o, b, y, !0), o = null), d.patchFlag === -2 && (P = !1, d.dynamicChildren = null), d.dynamicChildren && o && o.dynamicChildren && o.dynamicChildren.hasOnce && (d.dynamicChildren === _a && (d.dynamicChildren = []), d.dynamicChildren.hasOnce = !0);
    const { type: v, ref: R, shapeFlag: F } = d;
    switch (v) {
      case Xt:
        w(o, d, V, C);
        break;
      case Ie:
        x(o, d, V, C);
        break;
      case dl:
        o == null && T(d, V, C, E);
        break;
      case q:
        ga(
          o,
          d,
          V,
          C,
          b,
          y,
          E,
          k,
          P
        );
        break;
      default:
        F & 1 ? G(
          o,
          d,
          V,
          C,
          b,
          y,
          E,
          k,
          P
        ) : F & 6 ? Aa(
          o,
          d,
          V,
          C,
          b,
          y,
          E,
          k,
          P
        ) : (F & 64 || F & 128) && v.process(
          o,
          d,
          V,
          C,
          b,
          y,
          E,
          k,
          P,
          $a
        );
    }
    R != null && b ? Ya(R, o && o.ref, y, d || o, !d) : R == null && o && o.ref != null && Ya(o.ref, null, y, o, !0);
  }, w = (o, d, V, C) => {
    if (o == null)
      l(
        d.el = u(d.children),
        V,
        C
      );
    else {
      const b = d.el = o.el;
      d.children !== o.children && c(b, d.children);
    }
  }, x = (o, d, V, C) => {
    o == null ? l(
      d.el = r(d.children || ""),
      V,
      C
    ) : d.el = o.el;
  }, T = (o, d, V, C) => {
    [o.el, o.anchor] = M(
      o.children,
      d,
      V,
      C,
      o.el,
      o.anchor
    );
  }, N = ({ el: o, anchor: d }, V, C) => {
    let b;
    for (; o && o !== d; )
      b = h(o), l(o, V, C), o = b;
    l(d, V, C);
  }, D = ({ el: o, anchor: d }) => {
    let V;
    for (; o && o !== d; )
      V = h(o), n(o), o = V;
    n(d);
  }, G = (o, d, V, C, b, y, E, k, P) => {
    if (d.type === "svg" ? E = "svg" : d.type === "math" && (E = "mathml"), o == null)
      _e(
        d,
        V,
        C,
        b,
        y,
        E,
        k,
        P
      );
    else {
      const v = o.el && o.el._isVueCE ? o.el : null;
      try {
        v && v._beginPatch(), se(
          o,
          d,
          b,
          y,
          E,
          k,
          P
        );
      } finally {
        v && v._endPatch();
      }
    }
  }, _e = (o, d, V, C, b, y, E, k) => {
    let P, v;
    const { props: R, shapeFlag: F, transition: $, dirs: H } = o;
    if (P = o.el = s(
      o.type,
      y,
      R && R.is,
      R
    ), F & 8 ? f(P, o.children) : F & 16 && j(
      o.children,
      P,
      null,
      C,
      b,
      fl(o, y),
      E,
      k
    ), H && ba(o, null, C, "created"), O(P, o, o.scopeId, E, C), R) {
      for (const ee in R)
        ee !== "value" && !Ua(ee) && i(P, ee, null, R[ee], y, C);
      "value" in R && i(P, "value", null, R.value, y), (v = R.onVnodeBeforeMount) && He(v, C, o);
    }
    H && ba(o, null, C, "beforeMount");
    const U = Ku(b, $);
    U ? $.beforeEnter(P) : $ && !$.persisted && (P[Wu] = !0), l(P, d, V), ((v = R && R.onVnodeMounted) || U || H) && be(() => {
      try {
        v && He(v, C, o), U && $.enter(P), H && ba(o, null, C, "mounted");
      } finally {
      }
    }, b);
  }, O = (o, d, V, C, b) => {
    if (V && S(o, V), C)
      for (let y = 0; y < C.length; y++)
        S(o, C[y]);
    if (b) {
      let y = b.subTree;
      if (d === y || Hi(y.type) && (y.ssContent === d || y.ssFallback === d)) {
        const E = b.vnode;
        O(
          o,
          E,
          E.scopeId,
          E.slotScopeIds,
          b.parent
        );
      }
    }
  }, j = (o, d, V, C, b, y, E, k, P = 0) => {
    for (let v = P; v < o.length; v++) {
      const R = o[v] = k ? aa(o[v]) : We(o[v]);
      p(
        null,
        R,
        d,
        V,
        C,
        b,
        y,
        E,
        k
      );
    }
  }, se = (o, d, V, C, b, y, E) => {
    const k = d.el = o.el;
    let { patchFlag: P, dynamicChildren: v, dirs: R } = d;
    P |= o.patchFlag & 16;
    const F = o.props || te, $ = d.props || te;
    let H;
    if (V && va(V, !1), (H = $.onVnodeBeforeUpdate) && He(H, V, d, o), R && ba(d, o, V, "beforeUpdate"), V && va(V, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    v && (!o.dynamicChildren || o.dynamicChildren.length !== v.length) && (P = 0, E = !1, v = null), (F.innerHTML && $.innerHTML == null || F.textContent && $.textContent == null) && f(k, ""), v ? sa(
      o.dynamicChildren,
      v,
      k,
      V,
      C,
      fl(d, b),
      y
    ) : E || le(
      o,
      d,
      k,
      null,
      V,
      C,
      fl(d, b),
      y,
      !1
    ), P > 0) {
      if (P & 16)
        pa(k, F, $, V, b);
      else if (P & 2 && F.class !== $.class && i(k, "class", null, $.class, b), P & 4 && i(k, "style", F.style, $.style, b), P & 8) {
        const U = d.dynamicProps;
        for (let ee = 0; ee < U.length; ee++) {
          const Q = U[ee], oe = F[Q], ce = $[Q];
          (ce !== oe || Q === "value") && i(k, Q, oe, ce, b, V);
        }
      }
      P & 1 && o.children !== d.children && f(k, d.children);
    } else !E && v == null && pa(k, F, $, V, b);
    ((H = $.onVnodeUpdated) || R) && be(() => {
      H && He(H, V, d, o), R && ba(d, o, V, "updated");
    }, C);
  }, sa = (o, d, V, C, b, y, E) => {
    for (let k = 0; k < d.length; k++) {
      const P = o[k], v = d[k], R = P.el || Za(P), F = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        R && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (P.type === q || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Ba(P, v) || // - In the case of a component, it could contain anything.
        P.shapeFlag & 198) ? m(R) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          V
        )
      );
      p(
        P,
        v,
        F,
        null,
        C,
        b,
        y,
        E,
        !0
      );
    }
  }, pa = (o, d, V, C, b) => {
    if (d !== V) {
      if (d !== te)
        for (const y in d)
          !Ua(y) && !(y in V) && i(
            o,
            y,
            d[y],
            null,
            b,
            C
          );
      for (const y in V) {
        if (Ua(y)) continue;
        const E = V[y], k = d[y];
        E !== k && y !== "value" && i(o, y, k, E, b, C);
      }
      "value" in V && i(o, "value", d.value, V.value, b);
    }
  }, ga = (o, d, V, C, b, y, E, k, P) => {
    const v = d.el = o ? o.el : u(""), R = d.anchor = o ? o.anchor : u("");
    let { patchFlag: F, dynamicChildren: $, slotScopeIds: H } = d;
    H && (k = k ? k.concat(H) : H), o == null ? (l(v, V, C), l(R, V, C), j(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      d.children || [],
      V,
      R,
      b,
      y,
      E,
      k,
      P
    )) : F > 0 && F & 64 && $ && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    o.dynamicChildren && o.dynamicChildren.length === $.length ? (sa(
      o.dynamicChildren,
      $,
      V,
      b,
      y,
      E,
      k
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (d.key != null || b && d === b.subTree) && Bi(
      o,
      d,
      !0
      /* shallow */
    )) : le(
      o,
      d,
      V,
      R,
      b,
      y,
      E,
      k,
      P
    );
  }, Aa = (o, d, V, C, b, y, E, k, P) => {
    d.slotScopeIds = k, o == null ? d.shapeFlag & 512 ? b.ctx.activate(
      d,
      V,
      C,
      E,
      P
    ) : La(
      d,
      V,
      C,
      b,
      y,
      E,
      P
    ) : mt(o, d, P);
  }, La = (o, d, V, C, b, y, E) => {
    const k = o.component = Xu(
      o,
      C,
      b
    );
    if (Ul(o) && (k.ctx.renderer = $a), Zu(k, !1, E), k.asyncDep) {
      if (b && b.registerDep(
        k,
        de,
        E,
        y
      ), !o.el) {
        const P = k.subTree = K(Ie);
        x(null, P, d, V), o.placeholder = P.el;
      }
    } else
      de(
        k,
        o,
        d,
        V,
        b,
        y,
        E
      );
  }, mt = (o, d, V) => {
    const C = d.component = o.component;
    if (Fu(o, d, V))
      if (C.asyncDep && !C.asyncResolved) {
        d.el = o.el, d.placeholder = o.placeholder, Z(C, d, V);
        return;
      } else
        C.next = d, C.update();
    else
      d.el = o.el, d.placeholder = o.placeholder, C.vnode = d;
  }, de = (o, d, V, C, b, y, E) => {
    const k = () => {
      if (o.isMounted) {
        let { next: F, bu: $, u: H, parent: U, vnode: ee } = o;
        {
          const Be = Ni(o);
          if (Be) {
            F && (F.el = ee.el, Z(o, F, E)), Be.asyncDep.then(() => {
              const Qe = () => {
                o.job.flags & 8 || (b && b.pendingBranch ? be(Qe, b) : v());
              };
              Qe.flags = 48, be(Qe, b);
            });
            return;
          }
        }
        let Q = F, oe;
        va(o, !1), F ? (F.el = ee.el, Z(o, F, E)) : F = ee, $ && wt($), (oe = F.props && F.props.onVnodeBeforeUpdate) && He(oe, U, F, ee), va(o, !0);
        const ce = hn(o), De = o.subTree;
        o.subTree = ce, p(
          De,
          ce,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          m(
            De.el || Za(De)
          ),
          // anchor may have changed if it's in a fragment
          pt(De),
          o,
          b,
          y
        ), F.el = ce.el, Q === null && Du(o, ce.el), H && be(H, b), (oe = F.props && F.props.onVnodeUpdated) && be(
          () => He(oe, U, F, ee),
          b
        );
      } else {
        let F;
        const { el: $, props: H } = d, { bm: U, m: ee, parent: Q, root: oe, type: ce } = o, De = Xa(d);
        va(o, !1), U && wt(U), !De && (F = H && H.onVnodeBeforeMount) && He(F, Q, d), va(o, !0);
        {
          oe.ce && oe.ce._hasShadowRoot() && oe.ce._injectChildStyle(
            ce,
            o.parent ? o.parent.type : void 0
          );
          const Be = o.subTree = hn(o);
          p(
            null,
            Be,
            V,
            C,
            o,
            b,
            y
          ), d.el = Be.el;
        }
        if (ee && be(ee, b), !De && (F = H && H.onVnodeMounted)) {
          const Be = d;
          be(
            () => He(F, Q, Be),
            b
          );
        }
        (d.shapeFlag & 256 || Q && Xa(Q.vnode) && Q.vnode.shapeFlag & 256) && o.a && be(o.a, b), o.isMounted = !0, d = V = C = null;
      }
    };
    o.scope.on();
    const P = o.effect = new Xn(k);
    o.scope.off();
    const v = o.update = P.run.bind(P), R = o.job = P.runIfDirty.bind(P);
    R.i = o, R.id = o.uid, P.scheduler = () => Gl(R), va(o, !0), v();
  }, Z = (o, d, V) => {
    d.component = o;
    const C = o.vnode.props;
    o.vnode = d, o.next = null, Lu(o, d.props, C, V), Bu(o, d.children, V), Je(), pi(o), Ye();
  }, le = (o, d, V, C, b, y, E, k, P = !1) => {
    const v = o && o.children, R = o ? o.shapeFlag : 0, F = d.children, { patchFlag: $, shapeFlag: H } = d;
    if ($ > 0) {
      if ($ & 128) {
        Vt(
          v,
          F,
          V,
          C,
          b,
          y,
          E,
          k,
          P
        );
        return;
      } else if ($ & 256) {
        ha(
          v,
          F,
          V,
          C,
          b,
          y,
          E,
          k,
          P
        );
        return;
      }
    }
    H & 8 ? (R & 16 && Ra(v, b, y), F !== v && f(V, F)) : R & 16 ? H & 16 ? Vt(
      v,
      F,
      V,
      C,
      b,
      y,
      E,
      k,
      P
    ) : Ra(v, b, y, !0) : (R & 8 && f(V, ""), H & 16 && j(
      F,
      V,
      C,
      b,
      y,
      E,
      k,
      P
    ));
  }, ha = (o, d, V, C, b, y, E, k, P) => {
    o = o || _a, d = d || _a;
    const v = o.length, R = d.length, F = Math.min(v, R);
    let $;
    for ($ = 0; $ < F; $++) {
      const H = d[$] = P ? aa(d[$]) : We(d[$]);
      p(
        o[$],
        H,
        V,
        null,
        b,
        y,
        E,
        k,
        P
      );
    }
    v > R ? Ra(
      o,
      b,
      y,
      !0,
      !1,
      F
    ) : j(
      d,
      V,
      C,
      b,
      y,
      E,
      k,
      P,
      F
    );
  }, Vt = (o, d, V, C, b, y, E, k, P) => {
    let v = 0;
    const R = d.length;
    let F = o.length - 1, $ = R - 1;
    for (; v <= F && v <= $; ) {
      const H = o[v], U = d[v] = P ? aa(d[v]) : We(d[v]);
      if (Ba(H, U))
        p(
          H,
          U,
          V,
          null,
          b,
          y,
          E,
          k,
          P
        );
      else
        break;
      v++;
    }
    for (; v <= F && v <= $; ) {
      const H = o[F], U = d[$] = P ? aa(d[$]) : We(d[$]);
      if (Ba(H, U))
        p(
          H,
          U,
          V,
          null,
          b,
          y,
          E,
          k,
          P
        );
      else
        break;
      F--, $--;
    }
    if (v > F) {
      if (v <= $) {
        const H = $ + 1, U = H < R ? d[H].el : C;
        for (; v <= $; )
          p(
            null,
            d[v] = P ? aa(d[v]) : We(d[v]),
            V,
            U,
            b,
            y,
            E,
            k,
            P
          ), v++;
      }
    } else if (v > $)
      for (; v <= F; )
        Fe(o[v], b, y, !0), v++;
    else {
      const H = v, U = v, ee = /* @__PURE__ */ new Map();
      for (v = U; v <= $; v++) {
        const Se = d[v] = P ? aa(d[v]) : We(d[v]);
        Se.key != null && ee.set(Se.key, v);
      }
      let Q, oe = 0;
      const ce = $ - U + 1;
      let De = !1, Be = 0;
      const Qe = new Array(ce);
      for (v = 0; v < ce; v++) Qe[v] = 0;
      for (v = H; v <= F; v++) {
        const Se = o[v];
        if (oe >= ce) {
          Fe(Se, b, y, !0);
          continue;
        }
        let Ne;
        if (Se.key != null)
          Ne = ee.get(Se.key);
        else
          for (Q = U; Q <= $; Q++)
            if (Qe[Q - U] === 0 && Ba(Se, d[Q])) {
              Ne = Q;
              break;
            }
        Ne === void 0 ? Fe(Se, b, y, !0) : (Qe[Ne - U] = v + 1, Ne >= Be ? Be = Ne : De = !0, p(
          Se,
          d[Ne],
          V,
          null,
          b,
          y,
          E,
          k,
          P
        ), oe++);
      }
      const Zl = De ? ju(Qe) : _a;
      for (Q = Zl.length - 1, v = ce - 1; v >= 0; v--) {
        const Se = U + v, Ne = d[Se], en = d[Se + 1], an = Se + 1 < R ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          en.el || Za(en)
        ) : C;
        Qe[v] === 0 ? p(
          null,
          Ne,
          V,
          an,
          b,
          y,
          E,
          k,
          P
        ) : De && (Q < 0 || v !== Zl[Q] ? xa(Ne, V, an, 2) : Q--);
      }
    }
  }, xa = (o, d, V, C, b = null) => {
    const { el: y, type: E, transition: k, children: P, shapeFlag: v } = o;
    if (v & 6) {
      xa(o.component.subTree, d, V, C);
      return;
    }
    if (v & 128) {
      o.suspense.move(d, V, C);
      return;
    }
    if (v & 64) {
      E.move(o, d, V, $a);
      return;
    }
    if (E === q) {
      l(y, d, V);
      for (let F = 0; F < P.length; F++)
        xa(P[F], d, V, C);
      l(o.anchor, d, V);
      return;
    }
    if (E === dl) {
      N(o, d, V);
      return;
    }
    if (C !== 2 && v & 1 && k)
      if (C === 0)
        k.persisted && !y[rl] ? l(y, d, V) : (k.beforeEnter(y), l(y, d, V), be(() => k.enter(y), b));
      else {
        const { leave: F, delayLeave: $, afterLeave: H } = k, U = () => {
          o.ctx.isUnmounted ? n(y) : l(y, d, V);
        }, ee = () => {
          const Q = y._isLeaving || !!y[rl];
          y._isLeaving && y[rl](
            !0
            /* cancelled */
          ), k.persisted && !Q ? U() : F(y, () => {
            U(), H && H();
          });
        };
        $ ? $(y, U, ee) : ee();
      }
    else
      l(y, d, V);
  }, Fe = (o, d, V, C = !1, b = !1) => {
    const {
      type: y,
      props: E,
      ref: k,
      children: P,
      dynamicChildren: v,
      shapeFlag: R,
      patchFlag: F,
      dirs: $,
      cacheIndex: H,
      memo: U
    } = o;
    if ((F === -2 || v && v.hasOnce) && (b = !1), k != null && (Je(), Ya(k, null, V, o, !0), Ye()), H != null && (!o.ctx || o.ctx === d) && (d.renderCache[H] = void 0), R & 256 && d.ctx.deactivate(o))
      return;
    const ee = R & 1 && $, Q = !Xa(o);
    let oe;
    if (Q && (oe = E && E.onVnodeBeforeUnmount) && He(oe, d, o), R & 6)
      is(o.component, V, C);
    else {
      if (R & 128) {
        o.suspense.unmount(V, C);
        return;
      }
      ee && ba(o, null, d, "beforeUnmount"), R & 64 ? o.type.remove(
        o,
        d,
        V,
        $a,
        C
      ) : v && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !v.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (y !== q || F > 0 && F & 64) ? Ra(
        v,
        d,
        V,
        !1,
        !0
      ) : (y === q && F & 384 || !b && R & 16) && Ra(P, d, V), C && Yl(o);
    }
    const ce = U != null && H == null;
    (Q && (oe = E && E.onVnodeUnmounted) || ee || ce) && be(() => {
      oe && He(oe, d, o), ee && ba(o, null, d, "unmounted"), ce && (o.el = null);
    }, V);
  }, Yl = (o) => {
    const { type: d, el: V, anchor: C, transition: b } = o, y = d === q;
    if (y && !b) {
      Xl(V, C);
      return;
    }
    if (d === dl) {
      D(o), b && !b.persisted && b.afterLeave && b.afterLeave();
      return;
    }
    const E = y ? Cl(o) : o, k = () => {
      y ? m(V) && Xl(V, C) : n(V), b && !b.persisted && b.afterLeave && b.afterLeave();
    };
    if (E && E.shapeFlag & 1 && b && !b.persisted) {
      const { leave: P, delayLeave: v } = b, R = E.el, F = () => P(R, k);
      v ? v(R, k, F) : F();
    } else
      k();
  }, Xl = (o, d) => {
    let V;
    for (; o !== d; )
      V = h(o), n(o), o = V;
    n(d);
  }, is = (o, d, V) => {
    const { bum: C, scope: b, job: y, subTree: E, um: k, m: P, a: v } = o;
    vn(P), vn(v), C && wt(C), b.stop(), y ? (y.flags |= 8, Fe(E, o, d, V)) : E && (E.transition = o.vnode.transition, Fe(E, o, d, V)), k && be(k, d);
    const R = () => {
      o.isUnmounted = !0;
    };
    R.flags = 16, be(R, d);
  }, Ra = (o, d, V, C = !1, b = !1, y = 0) => {
    for (let E = y; E < o.length; E++)
      Fe(o[E], d, V, C, b);
  }, pt = (o) => {
    if (o.shapeFlag & 6)
      return pt(o.component.subTree);
    if (o.shapeFlag & 128)
      return o.suspense.next();
    const d = h(o.anchor || o.el), V = d && d[lu];
    return V ? h(V) : d;
  }, Ql = (o, d, V) => {
    const C = o && d._vnode ? void 0 : o && o.component ? o.component.uid : Yu();
    Xs(() => {
      o == null ? d._vnode && Fe(d._vnode, null, null, !0) : p(
        d._vnode || null,
        o,
        d,
        null,
        null,
        null,
        V
      ), d._vnode = o;
    }, C);
  }, $a = {
    p,
    um: Fe,
    m: xa,
    r: Yl,
    mt: La,
    mc: j,
    pc: le,
    pbc: sa,
    n: pt,
    o: e
  };
  return {
    render: Ql,
    hydrate: void 0,
    createApp: Au(Ql)
  };
}
function fl({ type: e, props: a }, t) {
  return t === "svg" && e === "foreignObject" || t === "mathml" && e === "annotation-xml" && a && a.encoding && a.encoding.includes("html") ? void 0 : t;
}
function va({ effect: e, job: a }, t) {
  t ? (e.flags |= 32, a.flags |= 4) : (e.flags &= -33, a.flags &= -5);
}
function Ku(e, a) {
  return (!e || e && !e.pendingBranch) && a && !a.persisted;
}
function Bi(e, a, t = !1) {
  const l = e.children, n = a.children;
  if (B(l) && B(n))
    for (let i = 0; i < l.length; i++) {
      const s = l[i];
      let u = n[i];
      u.shapeFlag & 1 && !u.dynamicChildren && ((u.patchFlag <= 0 || u.patchFlag === 32) && (u = n[i] = aa(n[i]), u.el = s.el), !t && u.patchFlag !== -2 && Bi(s, u)), u.type === Xt && (u.patchFlag === -1 && (u = n[i] = aa(u)), u.el = s.el), u.type === Ie && !u.el && (u.el = s.el);
    }
}
function ju(e) {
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
const Hi = (e) => e.__isSuspense, Wu = /* @__PURE__ */ Symbol("_deferredEnter");
function Gu(e, a) {
  a && a.pendingBranch ? B(e) ? a.effects.push(...e) : a.effects.push(e) : Ys(e);
}
const q = /* @__PURE__ */ Symbol.for("v-fgt"), Xt = /* @__PURE__ */ Symbol.for("v-txt"), Ie = /* @__PURE__ */ Symbol.for("v-cmt"), dl = /* @__PURE__ */ Symbol.for("v-stc"), Ca = [];
let we = null;
function L(e = !1) {
  Ca.push(we = e ? null : []);
}
function Ki() {
  Ca.pop(), we = Ca[Ca.length - 1] || null;
}
let st = 1;
function Lt(e, a = !1) {
  st += e, e < 0 && we && a && (we.hasOnce = !0);
}
function ji(e) {
  return e.dynamicChildren = st > 0 ? we || _a : null, Ki(), st > 0 && we && we.push(e), e;
}
function I(e, a, t, l, n, i) {
  return ji(
    A(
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
function A(e, a = null, t = null, l = 0, n = null, i = e === q ? 0 : 1, s = !1, u = !1) {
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
  if ((!e || e === xu) && (e = Ie), rt(e)) {
    const u = Fa(
      e,
      a,
      !0
      /* mergeRef: true */
    );
    return t && Rt(u, t), st > 0 && !i && we && (u.shapeFlag & 6 ? we[we.indexOf(e)] = u : we.push(u)), u.patchFlag = -2, u;
  }
  if (lr(e) && (e = e.__vccOpts), a) {
    a = zu(a);
    let { class: u, style: r } = a;
    u && !ue(u) && (a.class = fa(u)), X(r) && (/* @__PURE__ */ jl(r) && !B(r) && (r = fe({}, r)), a.style = Wt(r));
  }
  const s = ue(e) ? 1 : Hi(e) ? 128 : Jt(e) ? 64 : X(e) ? 4 : W(e) ? 2 : 0;
  return A(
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
function zu(e) {
  return e ? /* @__PURE__ */ jl(e) ? fe({}, e) : Di(e) ? fe({}, e[Ji] || e) : e : null;
}
function Fa(e, a, t = !1, l = !1) {
  const { props: n, ref: i, patchFlag: s, children: u, transition: r } = e, c = a ? qu(n || {}, a) : n, f = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: c,
    key: c && Wi(c),
    ref: a && a.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      t && i ? B(i) ? i.concat(Ct(a)) : [i, Ct(a)] : Ct(a)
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
    ssContent: e.ssContent && Fa(e.ssContent),
    ssFallback: e.ssFallback && Fa(e.ssFallback),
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
function Gi(e = " ", a = 0) {
  return K(Xt, null, e, a);
}
function Da(e = "", a = !1) {
  return a ? (L(), ut(Ie, null, e)) : K(Ie, null, e);
}
function We(e) {
  return e == null || typeof e == "boolean" ? K(Ie) : B(e) ? K(
    q,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : rt(e) ? aa(e) : K(Xt, null, String(e));
}
function aa(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Fa(e);
}
function Rt(e, a) {
  let t = 0;
  const { shapeFlag: l } = e;
  if (a == null)
    a = null;
  else if (B(a))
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
    a = String(a), l & 64 ? (t = 16, a = [Gi(a)]) : t = 8;
  e.children = a, e.shapeFlag |= t;
}
function qu(...e) {
  const a = {};
  for (let t = 0; t < e.length; t++) {
    const l = e[t];
    for (const n in l)
      if (n === "class")
        a.class !== l.class && (a.class = fa([a.class, l.class]));
      else if (n === "style")
        a.style = Wt([a.style, l.style]);
      else if (Nt(n)) {
        const i = a[n], s = l[n];
        s && i !== s && !(B(i) && i.includes(s)) ? a[n] = i ? [].concat(i, s) : s : s == null && i == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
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
const Ju = /* @__PURE__ */ Mi();
let Ui = 0;
function Yu() {
  return Ui;
}
function Xu(e, a, t) {
  const l = e.type, n = (a ? a.appContext : e.appContext) || Ju, i = {
    uid: Ui++,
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
    scope: new ys(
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
    propsDefaults: te,
    // inheritAttrs
    inheritAttrs: l.inheritAttrs,
    // state
    ctx: te,
    data: te,
    props: te,
    attrs: te,
    slots: te,
    refs: te,
    setupState: te,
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
  return i.ctx = { _: i }, i.root = a ? a.root : i, i.emit = Pu.bind(null, i), e.ce && e.ce(i), i;
}
let ye = null;
const Qu = () => ye || Me;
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
}, yn = () => {
  ye && ye.scope.off(), $t(null);
};
function zi(e) {
  return e.vnode.shapeFlag & 4;
}
let ft = !1;
function Zu(e, a = !1, t = !1) {
  a && ot(a);
  const { props: l, children: n } = e.vnode, i = zi(e);
  Ou(e, l, i, a), Iu(e, n, t || a);
  const s = i ? er(e, a) : void 0;
  return a && ot(!1), s;
}
function er(e, a) {
  const t = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, bu);
  const { setup: l } = t;
  if (l) {
    Je();
    const n = e.setupContext = l.length > 1 ? tr(e) : null, i = ct(e), s = dt(
      l,
      e,
      0,
      [
        e.props,
        n
      ]
    ), u = jn(s);
    if (Ye(), i(), (u || e.sp) && !Xa(e) && Si(e), u) {
      if (s.then(yn, yn), a)
        return s.then((r) => {
          ot(!0);
          try {
            _n(e, r, a);
          } finally {
            ot(!1);
          }
        }).catch((r) => {
          qt(r, e, 0, void 0, !0), e.ssrRender = (c, f) => f("<!---->");
        });
      e.asyncDep = s;
    } else
      _n(e, s);
  } else
    qi(e);
}
function _n(e, a, t) {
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
      Ye(), n();
    }
  }
}
const Ji = /* @__PURE__ */ Symbol(), ar = {
  get(e, a) {
    return ge(e, "get", ""), a === Ji ? e : e[a];
  }
};
function tr(e) {
  const a = (t) => {
    e.exposed = t || {};
  };
  return {
    attrs: new Proxy(e.attrs, ar),
    slots: e.slots,
    emit: e.emit,
    expose: a
  };
}
function Qt(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(ci(Ns(e.exposed)), {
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
function lr(e) {
  return W(e) && "__vccOpts" in e;
}
const ie = (e, a) => /* @__PURE__ */ Gs(e, a, ft);
function nr(e, a, t) {
  try {
    Lt(-1);
    const l = arguments.length;
    return l === 2 ? X(a) && !B(a) ? rt(a) ? K(e, null, [a]) : K(e, a) : K(e, null, a) : (l > 3 ? t = Array.prototype.slice.call(arguments, 2) : l === 3 && rt(t) && (t = [t]), K(e, a, t));
  } finally {
    Lt(1);
  }
}
const ir = "3.5.46";
/**
* @vue/runtime-dom v3.5.46
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let El;
const Sn = typeof window < "u" && window.trustedTypes;
if (Sn)
  try {
    El = /* @__PURE__ */ Sn.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Yi = El ? (e) => El.createHTML(e) : (e) => e, sr = "http://www.w3.org/2000/svg", ur = "http://www.w3.org/1998/Math/MathML", ea = typeof document < "u" ? document : null, wn = ea && /* @__PURE__ */ ea.createElement("template"), rr = {
  insert: (e, a, t) => {
    a.insertBefore(e, t || null);
  },
  remove: (e) => {
    const a = e.parentNode;
    a && a.removeChild(e);
  },
  createElement: (e, a, t, l) => {
    const n = a === "svg" ? ea.createElementNS(sr, e) : a === "mathml" ? ea.createElementNS(ur, e) : t ? ea.createElement(e, { is: t }) : ea.createElement(e);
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
      wn.innerHTML = Yi(
        l === "svg" ? `<svg>${e}</svg>` : l === "mathml" ? `<math>${e}</math>` : e
      );
      const u = wn.content;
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
}, or = /* @__PURE__ */ Symbol("_vtc");
function fr(e, a, t) {
  const l = e[or];
  l && (a = (a ? [a, ...l] : [...l]).join(" ")), a == null ? e.removeAttribute("class") : t ? e.setAttribute("class", a) : e.className = a;
}
const Cn = /* @__PURE__ */ Symbol("_vod"), dr = /* @__PURE__ */ Symbol("_vsh"), cr = /* @__PURE__ */ Symbol(""), mr = /(?:^|;)\s*display\s*:/;
function Vr(e, a, t) {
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
      u != null ? gr(
        e,
        s,
        !ue(a) && a ? a[s] : void 0,
        u
      ) || Wa(l, s, u) : Wa(l, s, "");
    }
  } else if (n) {
    if (a !== t) {
      const s = l[cr];
      s && (t += ";" + s), l.cssText = t, i = mr.test(t);
    }
  } else a && e.removeAttribute("style");
  Cn in e && ((!n || a !== t) && (e[Cn] = i ? l.display : ""), e[dr] && (l.display = "none"));
}
const bt = /\s*!important$/;
function Wa(e, a, t) {
  if (B(t))
    t.forEach((l) => Wa(e, a, l));
  else if (t == null && (t = ""), a.startsWith("--"))
    bt.test(t) ? e.setProperty(a, t.replace(bt, ""), "important") : e.setProperty(a, t);
  else {
    const l = pr(e, a);
    bt.test(t) ? e.setProperty(
      ma(l),
      t.replace(bt, ""),
      "important"
    ) : e[l] = t;
  }
}
const An = ["Webkit", "Moz", "ms"], cl = {};
function pr(e, a) {
  const t = cl[a];
  if (t)
    return t;
  let l = Le(a);
  if (l !== "filter" && l in e)
    return cl[a] = l;
  l = Un(l);
  for (let n = 0; n < An.length; n++) {
    const i = An[n] + l;
    if (i in e)
      return cl[a] = i;
  }
  return a;
}
function gr(e, a, t, l) {
  return e.tagName === "TEXTAREA" && (a === "width" || a === "height") && ue(l) && t === l;
}
const Mn = "http://www.w3.org/1999/xlink";
function Pn(e, a, t, l, n, i = xs(a)) {
  l && a.startsWith("xlink:") ? t == null ? e.removeAttributeNS(Mn, a.slice(6, a.length)) : e.setAttributeNS(Mn, a, t) : t == null || i && !qn(t) ? e.removeAttribute(a) : e.setAttribute(
    a,
    i ? "" : qe(t) ? String(t) : t
  );
}
function kn(e, a, t, l, n) {
  if (a === "innerHTML" || a === "textContent") {
    t != null && (e[a] = a === "innerHTML" ? Yi(t) : t);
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
function hr(e, a, t, l) {
  e.removeEventListener(a, t, l);
}
const En = /* @__PURE__ */ Symbol("_vei");
function xr(e, a, t, l, n = null) {
  const i = e[En] || (e[En] = {}), s = i[a];
  if (l && s)
    s.value = l;
  else {
    const [u, r] = yr(a);
    if (l) {
      const c = i[a] = wr(
        l,
        n
      );
      Ea(e, u, c, r);
    } else s && (hr(e, u, s, r), i[a] = void 0);
  }
}
const br = /(Once|Passive|Capture)$/, vr = /^on:?(?:Once|Passive|Capture)$/;
function yr(e) {
  let a, t;
  for (; (t = e.match(br)) && !vr.test(e); )
    a || (a = {}), e = e.slice(0, e.length - t[1].length), a[t[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : ma(e.slice(2)), a];
}
let ml = 0;
const _r = /* @__PURE__ */ Promise.resolve(), Sr = () => ml || (_r.then(() => ml = 0), ml = Date.now());
function wr(e, a) {
  const t = (l) => {
    if (!l._vts)
      l._vts = Date.now();
    else if (l._vts <= t.attached)
      return;
    const n = t.value;
    if (B(n)) {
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
  return t.value = e, t.attached = Sr(), t;
}
const Tn = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Cr = (e, a, t, l, n, i) => {
  const s = n === "svg";
  a === "class" ? fr(e, l, s) : a === "style" ? Vr(e, t, l) : Nt(a) ? Ht(a) || xr(e, a, t, l, i) : (a[0] === "." ? (a = a.slice(1), !0) : a[0] === "^" ? (a = a.slice(1), !1) : Ar(e, a, l, s)) ? (kn(e, a, l), !e.tagName.includes("-") && (a === "value" || a === "checked" || a === "selected") && Pn(e, a, l, s, i, a !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Mr(e, a) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(a) || !ue(l))) ? kn(e, Le(a), l, i, a) : (a === "true-value" ? e._trueValue = l : a === "false-value" && (e._falseValue = l), Pn(e, a, l, s));
};
function Ar(e, a, t, l) {
  if (l)
    return !!(a === "innerHTML" || a === "textContent" || a in e && Tn(a) && W(t));
  if (a === "spellcheck" || a === "draggable" || a === "translate" || a === "autocorrect" || a === "sandbox" && e.tagName === "IFRAME" || a === "form" || a === "list" && e.tagName === "INPUT" || a === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (a === "width" || a === "height") {
    const n = e.tagName;
    if (n === "IMG" || n === "VIDEO" || n === "CANVAS" || n === "SOURCE")
      return !1;
  }
  return Tn(a) && ue(t) ? !1 : a in e;
}
function Mr(e, a) {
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
  return B(a) ? (t) => wt(a, t) : a;
};
function Pr(e) {
  e.target.composing = !0;
}
function Dn(e) {
  const a = e.target;
  a.composing && (a.composing = !1, a.dispatchEvent(new Event("input")));
}
const vt = /* @__PURE__ */ Symbol("_assign"), yt = /* @__PURE__ */ Symbol("_initialValue");
function Vl(e, a, t) {
  return a && (e = e.trim()), t && (e = Rl(e)), e;
}
const Xi = {
  created(e, { modifiers: { lazy: a, trim: t, number: l } }, n) {
    e.parentNode && (e.type === "text" ? e[yt] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[yt] = e.defaultValue.replace(/\r\n?/g, `
`))), e[vt] = Fn(n);
    const i = l || n.props && n.props.type === "number";
    Ea(e, a ? "change" : "input", (s) => {
      s.target.composing || e[vt](Vl(e.value, t, i));
    }), (t || i) && Ea(e, "change", () => {
      e.value = Vl(e.value, t, i);
    }), a || (Ea(e, "compositionstart", Pr), Ea(e, "compositionend", Dn), Ea(e, "change", Dn));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: a, modifiers: { trim: t, number: l } }) {
    const n = a ?? "", i = e[yt];
    delete e[yt], i !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== i ? e[vt](Vl(e.value, t, l)) : e.value = n;
  },
  beforeUpdate(e, { value: a, oldValue: t, modifiers: { lazy: l, trim: n, number: i } }, s) {
    if (e[vt] = Fn(s), e.composing) return;
    const u = (i || e.type === "number") && !/^0\d/.test(e.value) ? Rl(e.value) : e.value, r = a ?? "";
    if (u === r)
      return;
    const c = e.getRootNode();
    (c instanceof Document || c instanceof ShadowRoot) && c.activeElement === e && e.type !== "range" && (l && a === t || n && e.value.trim() === r) || (e.value = r);
  }
}, kr = ["ctrl", "shift", "alt", "meta"], Er = {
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
  exact: (e, a) => kr.some((t) => e[`${t}Key`] && !a.includes(t))
}, et = (e, a) => {
  if (!e) return e;
  const t = e._withMods || (e._withMods = {}), l = a.join(".");
  return t[l] || (t[l] = ((n, ...i) => {
    for (let s = 0; s < a.length; s++) {
      const u = Er[a[s]];
      if (u && u(n, a)) return;
    }
    return e(n, ...i);
  }));
}, Tr = {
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
    const i = ma(n.key);
    if (a.some(
      (s) => s === i || Tr[s] === i
    ))
      return e(n);
  }));
}, Fr = /* @__PURE__ */ fe({ patchProp: Cr }, rr);
let On;
function Dr() {
  return On || (On = Nu(Fr));
}
const Or = ((...e) => {
  const a = Dr().createApp(...e), { mount: t } = a;
  return a.mount = (l) => {
    const n = Rr(l);
    if (!n) return;
    const i = a._component;
    !W(i) && !i.render && !i.template && (i.template = n.innerHTML), n.nodeType === 1 && (n.textContent = "");
    const s = t(n, !1, Lr(n));
    return n instanceof Element && (n.removeAttribute("v-cloak"), n.setAttribute("data-v-app", "")), s;
  }, a;
});
function Lr(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Rr(e) {
  return ue(e) ? document.querySelector(e) : e;
}
const $r = ':host{--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--accent-ink: #1a1203;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;--sans: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;--mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;display:block;color:var(--fg);font:11px/1.35 var(--sans)}@media(prefers-color-scheme:dark){:host{--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--accent-ink: #1a1203;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}}:host([theme="light"]){--bg: #b9bbbd;--device: #cfd1d3;--panel: #dcdedf;--inset: #c4c6c8;--line: #a9acaf;--fg: #17181a;--muted: #55595e;--accent: #e8891a;--mod: #1f8fb3;--neg: #b3471f;--knob-track: #a5a8ab;color-scheme:light}:host([theme="dark"]){--bg: #161718;--device: #232426;--panel: #2c2d30;--inset: #1b1c1e;--line: #3b3d41;--fg: #d6d8db;--muted: #8b8f95;--accent: #ffa23e;--mod: #52c3e3;--neg: #e8794c;--knob-track: #45484d;color-scheme:dark}*{box-sizing:border-box}button,select,input{font:inherit;color:inherit}.lbl{font-size:10px;color:var(--muted);letter-spacing:.02em}:focus-visible{outline:2px solid var(--mod);outline-offset:1px}.scroller{overflow-x:auto}.device{background:var(--device);border:1px solid var(--line);border-radius:4px;overflow:hidden;min-width:1160px}.titlebar{display:flex;align-items:center;gap:10px;padding:5px 10px;background:var(--panel);border-bottom:1px solid var(--line)}.titlebar h1{font-size:12px;font-weight:700;margin:0;letter-spacing:.02em}.titlebar .sp{flex:1}.pill{border:1px solid var(--line);background:var(--inset);border-radius:3px;padding:2px 7px;cursor:pointer}.pill:disabled{opacity:.4;cursor:default}.pill[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}.onoff{width:10px;height:10px;border-radius:50%;background:var(--accent);display:inline-block}.voicedots{display:inline-flex;gap:3px}.voicedots i{width:6px;height:6px;border-radius:1px;background:var(--inset);border:1px solid var(--line)}.voicedots i.on{background:var(--accent);border-color:var(--accent)}.editor{display:grid;grid-template-columns:310px 210px minmax(0,1fr);gap:1px;background:var(--line)}.sec{background:var(--device);padding:10px 12px;display:flex;flex-direction:column;gap:10px;min-width:0}.sec h2{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin:0;font-weight:600;display:flex;justify-content:space-between;gap:8px}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}.row.spread{justify-content:space-between}.banks{display:flex;flex-direction:column;gap:4px}.bank{display:grid;grid-template-columns:62px repeat(8,minmax(0,1fr));gap:2px;align-items:center}.bank .bl{font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}.eb{height:22px;border:1px solid var(--line);background:var(--inset);border-radius:2px;cursor:pointer;font-family:var(--mono);font-size:10px;padding:0}.eb:hover{border-color:var(--muted)}.eb[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:600}.engname{background:var(--inset);border-radius:3px;padding:6px 8px}.engname b{font-size:13px}.knob{display:flex;flex-direction:column;align-items:center;gap:2px;width:62px;-webkit-user-select:none;user-select:none}.knob .dial{cursor:ns-resize;touch-action:none;border-radius:50%}.knob .dial:focus-visible{outline-offset:-2px}.knob .kval{cursor:text}.knob .kedit{width:64px;border:1px solid var(--mod);color:var(--fg);outline:none;-webkit-user-select:text;user-select:text}.knob.big{width:86px}.knob.off{opacity:.35}.knob.off .dial,.knob.off .kval{cursor:default}.knob svg{display:block;overflow:visible}.knob .kname{font-size:10px;font-weight:600;text-align:center}.knob .ksub{font-size:9px;color:var(--muted);text-align:center;min-height:2.4em;line-height:1.2}.knob .kval{font-family:var(--mono);font-size:10px;background:var(--inset);border-radius:2px;padding:0 4px;min-width:40px;text-align:center;white-space:nowrap}.trk{fill:none;stroke:var(--knob-track);stroke-linecap:round}.val{fill:none;stroke:var(--accent);stroke-linecap:round}.modarc{fill:none;stroke:var(--mod);stroke-linecap:round;opacity:.85}.cap{fill:var(--panel);stroke:var(--line)}.ptr{stroke:var(--fg);stroke-width:2;stroke-linecap:round}.seg{display:inline-flex;border:1px solid var(--line);border-radius:3px;overflow:hidden}.seg button{border:0;background:var(--inset);padding:3px 7px;cursor:pointer;border-right:1px solid var(--line)}.seg button:last-child{border-right:0}.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);font-weight:600}.field{display:flex;flex-direction:column;gap:3px;align-items:flex-start}.stepper{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:3px;background:var(--inset)}.stepper button{border:0;background:transparent;width:20px;cursor:pointer}.stepper button:disabled{opacity:.35;cursor:default}.stepper span{min-width:34px;text-align:center;font-family:var(--mono)}.tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:-2px 0 0}.tabs button{border:1px solid var(--line);border-bottom:0;background:var(--inset);padding:4px 10px;border-radius:3px 3px 0 0;cursor:pointer;font-weight:600}.tabs button[aria-selected=true]{background:var(--panel);color:var(--fg);box-shadow:inset 0 2px 0 var(--accent)}.tabbody{background:var(--panel);border:1px solid var(--line);border-top:0;padding:10px;border-radius:0 0 3px 3px;min-width:0}.mxwrap{overflow-x:auto}table.mx{border-collapse:separate;border-spacing:2px}.mx th{font-weight:600;font-size:10px;padding:2px 4px;white-space:nowrap}.mx thead th{color:var(--muted);text-align:center}.mx thead th.grp{font-size:9px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid var(--line)}.mx tbody th{text-align:left;min-width:96px}.mx tbody th .sub{display:block;font-weight:400;font-size:9px;color:var(--muted)}.cell{width:44px;height:22px;background:var(--inset);border-radius:2px;position:relative;cursor:ns-resize;touch-action:none;-webkit-user-select:none;user-select:none;font-family:var(--mono);font-size:9.5px;text-align:center;line-height:22px;overflow:hidden}.cell .f{position:absolute;top:3px;bottom:3px;border-radius:1px}.cell .f.p{left:50%;background:var(--mod)}.cell .f.n{right:50%;background:var(--neg)}.cell .t{position:relative;color:var(--fg)}.cell.zero .t{color:transparent}.cell:hover,.cell.dragging{outline:1px solid var(--muted)}.cell .cedit{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;border:1px solid var(--mod);background:var(--panel);color:var(--fg);font:inherit;text-align:center;padding:0;outline:none}.cell.on .t{font-weight:600}.mxfoot{display:flex;gap:14px;align-items:flex-start;margin-top:10px}.modgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:8px}.mcard{background:var(--device);border:1px solid var(--line);border-radius:3px;padding:8px;display:flex;flex-direction:column;gap:6px}.mcard header{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:700;font-size:11px}.mcard header .row{gap:4px;align-items:center}.mcard svg.plot{width:100%;height:64px;background:var(--inset);border-radius:2px;display:block}.plot .curve{fill:none;stroke:var(--mod);stroke-width:1.6}.plot .area{fill:var(--mod);opacity:.15}.plot .mid{stroke:var(--line);stroke-dasharray:2 3}.mcard .row{gap:2px;justify-content:space-between;flex-wrap:nowrap}.mcard .knob{width:48px}select{background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:2px 4px}.num{width:52px;background:var(--inset);border:1px solid var(--line);border-radius:3px;padding:1px 4px;font-family:var(--mono)}.internals{display:flex;flex-direction:column;gap:12px}.slots{display:flex;gap:10px;flex-wrap:wrap}.slot{display:inline-flex;align-items:center;gap:4px}.slotname,.badge{font-family:var(--mono);font-size:10px;font-weight:700;color:var(--accent-ink);background:var(--mod);border-radius:2px;padding:0 4px}.igrid{display:grid;grid-template-columns:repeat(6,74px);gap:12px 8px}.icell{position:relative;display:flex;justify-content:center}.icell .badge{position:absolute;top:0;right:2px}.icell .knob .kname{min-height:2.6em;line-height:1.25}tr.off th,tr.off .cell{opacity:.35}', Ir = /* @__PURE__ */ JSON.parse(`[{"id":0,"flags":1,"minValue":0,"maxValue":23,"defaultValue":8,"name":"Engine"},{"id":1,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Harmonics"},{"id":2,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Timbre"},{"id":3,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Morph"},{"id":4,"flags":3,"minValue":-48,"maxValue":48,"defaultValue":0,"name":"Coarse"},{"id":5,"flags":2,"minValue":-100,"maxValue":100,"defaultValue":0,"name":"Fine"},{"id":6,"flags":2,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Out/Aux"},{"id":7,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.8,"name":"Level"},{"id":8,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Note Mode"},{"id":9,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"LPG Mode"},{"id":10,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LPG Colour"},{"id":11,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LPG Decay"},{"id":12,"flags":2,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Accent"},{"id":13,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Voice Mode"},{"id":14,"flags":1,"minValue":1,"maxValue":16,"defaultValue":8,"name":"Voices"},{"id":15,"flags":0,"minValue":0,"maxValue":2000,"defaultValue":0,"name":"Glide"},{"id":16,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Time"},{"id":17,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Mod Amount"},{"id":18,"flags":1,"minValue":0,"maxValue":96,"defaultValue":48,"name":"Bend Range"},{"id":19,"flags":0,"minValue":20,"maxValue":300,"defaultValue":120,"name":"Tempo"},{"id":20,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"MIDI Mode"},{"id":100,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":2,"name":"Amp Attack"},{"id":101,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":300,"name":"Amp Decay"},{"id":102,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Amp Sustain"},{"id":103,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":200,"name":"Amp Release"},{"id":104,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp Attack Slope"},{"id":105,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Amp Decay Slope"},{"id":106,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Amp Release Slope"},{"id":107,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Amp Loop"},{"id":116,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":0,"name":"Env 2 Attack"},{"id":117,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":90,"name":"Env 2 Decay"},{"id":118,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Env 2 Sustain"},{"id":119,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":60,"name":"Env 2 Release"},{"id":120,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 Attack Slope"},{"id":121,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 2 Decay Slope"},{"id":122,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 2 Release Slope"},{"id":123,"flags":1,"minValue":0,"maxValue":2,"defaultValue":1,"name":"Env 2 Loop"},{"id":132,"flags":0,"minValue":0,"maxValue":10000,"defaultValue":5,"name":"Env 3 Attack"},{"id":133,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":600,"name":"Env 3 Decay"},{"id":134,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.3,"name":"Env 3 Sustain"},{"id":135,"flags":0,"minValue":1,"maxValue":20000,"defaultValue":400,"name":"Env 3 Release"},{"id":136,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 Attack Slope"},{"id":137,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 3 Decay Slope"},{"id":138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.6,"name":"Env 3 Release Slope"},{"id":139,"flags":1,"minValue":0,"maxValue":2,"defaultValue":0,"name":"Env 3 Loop"},{"id":200,"flags":1,"minValue":0,"maxValue":4,"defaultValue":0,"name":"LFO 1 Shape"},{"id":201,"flags":0,"minValue":0.01,"maxValue":40,"defaultValue":2.2,"name":"LFO 1 Rate"},{"id":202,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 1 Sync"},{"id":203,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 1 Amount"},{"id":204,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LFO 1 Shape Amount"},{"id":205,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 1 Phase"},{"id":206,"flags":0,"minValue":0,"maxValue":5000,"defaultValue":0,"name":"LFO 1 Fade In"},{"id":207,"flags":1,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 1 Retrigger"},{"id":208,"flags":1,"minValue":0,"maxValue":10,"defaultValue":6,"name":"LFO 1 Division"},{"id":216,"flags":1,"minValue":0,"maxValue":4,"defaultValue":4,"name":"LFO 2 Shape"},{"id":217,"flags":0,"minValue":0.01,"maxValue":40,"defaultValue":7,"name":"LFO 2 Rate"},{"id":218,"flags":1,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 2 Sync"},{"id":219,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 2 Amount"},{"id":220,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"LFO 2 Shape Amount"},{"id":221,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"LFO 2 Phase"},{"id":222,"flags":0,"minValue":0,"maxValue":5000,"defaultValue":0,"name":"LFO 2 Fade In"},{"id":223,"flags":1,"minValue":0,"maxValue":1,"defaultValue":1,"name":"LFO 2 Retrigger"},{"id":224,"flags":1,"minValue":0,"maxValue":10,"defaultValue":6,"name":"LFO 2 Division"},{"id":1000,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Pitch"},{"id":1001,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Pitch"},{"id":1002,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Pitch"},{"id":1003,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Pitch"},{"id":1004,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Pitch"},{"id":1005,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Pitch"},{"id":1006,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Pitch"},{"id":1007,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Pitch"},{"id":1008,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Pitch"},{"id":1009,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Pitch"},{"id":1010,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Pitch"},{"id":1011,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Pitch"},{"id":1016,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Harmonics"},{"id":1017,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Harmonics"},{"id":1018,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Harmonics"},{"id":1019,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Harmonics"},{"id":1020,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Harmonics"},{"id":1021,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Harmonics"},{"id":1022,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Harmonics"},{"id":1023,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Harmonics"},{"id":1024,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Harmonics"},{"id":1025,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Harmonics"},{"id":1026,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Harmonics"},{"id":1027,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Harmonics"},{"id":1032,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Timbre"},{"id":1033,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Timbre"},{"id":1034,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Timbre"},{"id":1035,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Timbre"},{"id":1036,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Timbre"},{"id":1037,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Timbre"},{"id":1038,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Timbre"},{"id":1039,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Timbre"},{"id":1040,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Timbre"},{"id":1041,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Timbre"},{"id":1042,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Timbre"},{"id":1043,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Timbre"},{"id":1048,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Morph"},{"id":1049,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Morph"},{"id":1050,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Morph"},{"id":1051,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Morph"},{"id":1052,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Morph"},{"id":1053,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Morph"},{"id":1054,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Morph"},{"id":1055,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Morph"},{"id":1056,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Morph"},{"id":1057,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Morph"},{"id":1058,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Morph"},{"id":1059,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Morph"},{"id":1064,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Level"},{"id":1065,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Level"},{"id":1066,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Level"},{"id":1067,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Level"},{"id":1068,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Level"},{"id":1069,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0.75,"name":"Velocity > Level"},{"id":1070,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Level"},{"id":1071,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Level"},{"id":1072,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Level"},{"id":1073,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Level"},{"id":1074,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Level"},{"id":1075,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Level"},{"id":1080,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Out/Aux"},{"id":1081,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Out/Aux"},{"id":1082,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Out/Aux"},{"id":1083,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Out/Aux"},{"id":1084,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Out/Aux"},{"id":1085,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Out/Aux"},{"id":1086,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Out/Aux"},{"id":1087,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Out/Aux"},{"id":1088,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Out/Aux"},{"id":1089,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Out/Aux"},{"id":1090,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Out/Aux"},{"id":1091,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Out/Aux"},{"id":1096,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Accent"},{"id":1097,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Accent"},{"id":1098,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Accent"},{"id":1099,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Accent"},{"id":1100,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Accent"},{"id":1101,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":1,"name":"Velocity > Accent"},{"id":1102,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Accent"},{"id":1103,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Accent"},{"id":1104,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Accent"},{"id":1105,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Accent"},{"id":1106,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Accent"},{"id":1107,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Accent"},{"id":1112,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > LPG Colour"},{"id":1113,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > LPG Colour"},{"id":1114,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > LPG Colour"},{"id":1115,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > LPG Colour"},{"id":1116,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > LPG Colour"},{"id":1117,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > LPG Colour"},{"id":1118,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > LPG Colour"},{"id":1119,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > LPG Colour"},{"id":1120,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > LPG Colour"},{"id":1121,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > LPG Colour"},{"id":1122,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > LPG Colour"},{"id":1123,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > LPG Colour"},{"id":1128,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > LPG Decay"},{"id":1129,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > LPG Decay"},{"id":1130,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > LPG Decay"},{"id":1131,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > LPG Decay"},{"id":1132,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > LPG Decay"},{"id":1133,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > LPG Decay"},{"id":1134,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > LPG Decay"},{"id":1135,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > LPG Decay"},{"id":1136,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > LPG Decay"},{"id":1137,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > LPG Decay"},{"id":1138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > LPG Decay"},{"id":1139,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > LPG Decay"},{"id":1144,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal A"},{"id":1145,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal A"},{"id":1146,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal A"},{"id":1147,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal A"},{"id":1148,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal A"},{"id":1149,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal A"},{"id":1150,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal A"},{"id":1151,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal A"},{"id":1152,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal A"},{"id":1153,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal A"},{"id":1154,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal A"},{"id":1155,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal A"},{"id":1160,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal B"},{"id":1161,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal B"},{"id":1162,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal B"},{"id":1163,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal B"},{"id":1164,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal B"},{"id":1165,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal B"},{"id":1166,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal B"},{"id":1167,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal B"},{"id":1168,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal B"},{"id":1169,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal B"},{"id":1170,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal B"},{"id":1171,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal B"},{"id":1176,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal C"},{"id":1177,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal C"},{"id":1178,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal C"},{"id":1179,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal C"},{"id":1180,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal C"},{"id":1181,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal C"},{"id":1182,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal C"},{"id":1183,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal C"},{"id":1184,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal C"},{"id":1185,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal C"},{"id":1186,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal C"},{"id":1187,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal C"},{"id":1192,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Amp > Internal D"},{"id":1193,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 2 > Internal D"},{"id":1194,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Env 3 > Internal D"},{"id":1195,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 1 > Internal D"},{"id":1196,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"LFO 2 > Internal D"},{"id":1197,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Velocity > Internal D"},{"id":1198,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Key > Internal D"},{"id":1199,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Random > Internal D"},{"id":1200,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Bend > Internal D"},{"id":1201,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Pressure > Internal D"},{"id":1202,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Slide > Internal D"},{"id":1203,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Mod Wheel > Internal D"},{"id":2000,"flags":0,"minValue":24,"maxValue":150,"defaultValue":120,"name":"Cutoff Span (st)"},{"id":2001,"flags":4,"minValue":4,"maxValue":200,"defaultValue":48,"name":"Max Resonance"},{"id":2002,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Drive (x)"},{"id":2003,"flags":4,"minValue":0.25,"maxValue":1,"defaultValue":0.5009999871253967,"name":"Sub Ratio (x)"},{"id":2004,"flags":4,"minValue":1000,"maxValue":18000,"defaultValue":12000,"name":"Max Cutoff (Hz)"},{"id":2005,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.125,"name":"Res Dead Zone"},{"id":2006,"flags":0,"minValue":0,"maxValue":0.20000000298023224,"defaultValue":0.02500000037252903,"name":"Stage 2 Q"},{"id":2007,"flags":0,"minValue":0,"maxValue":0.44999998807907104,"defaultValue":0.30000001192092896,"name":"Sub Onset"},{"id":2008,"flags":0,"minValue":0.5,"maxValue":0.9950000047683716,"defaultValue":0.9800000190734863,"name":"Max Pulse Width"},{"id":2009,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.4000000059604645,"name":"4-Pole Range"},{"id":2012,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2013,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2014,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2015,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2016,"flags":4,"minValue":1,"maxValue":24,"defaultValue":8,"name":"Max Index"},{"id":2017,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Mod Shape"},{"id":2018,"flags":0,"minValue":-0.49000000953674316,"maxValue":0.49000000953674316,"defaultValue":0.49000000953674316,"name":"Skew Range"},{"id":2019,"flags":0,"minValue":-12,"maxValue":12,"defaultValue":0,"name":"Mod Detune (st)"},{"id":2020,"flags":0,"minValue":1,"maxValue":3,"defaultValue":2,"name":"Index Curve"},{"id":2021,"flags":0,"minValue":0,"maxValue":4,"defaultValue":3.799999952316284,"name":"HF Taming"},{"id":2028,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2029,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2030,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2031,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2032,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2033,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2034,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2035,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2036,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2037,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2038,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2039,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2040,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2044,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2045,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2046,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2047,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2048,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2049,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2050,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2051,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2052,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2053,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2054,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2055,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2056,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2060,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2061,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2062,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2063,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2064,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Envelope Speed (x)"},{"id":2065,"flags":0,"minValue":0.800000011920929,"maxValue":1.2000000476837158,"defaultValue":1,"name":"Ratio Stretch (x)"},{"id":2066,"flags":0,"minValue":-7,"maxValue":2,"defaultValue":0,"name":"Feedback Offset"},{"id":2067,"flags":0,"minValue":0,"maxValue":96,"defaultValue":32,"name":"Brightness Depth"},{"id":2068,"flags":0,"minValue":0,"maxValue":0.15000000596046448,"defaultValue":0.014999999664723873,"name":"Detune Spread (st)"},{"id":2069,"flags":4,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.25,"name":"Drive (x)"},{"id":2070,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":1.5,"name":"Scrub Span (s)"},{"id":2071,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Velocity Depth"},{"id":2072,"flags":0,"minValue":0,"maxValue":12,"defaultValue":8,"name":"Env Time Range (oct)"},{"id":2076,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2077,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2078,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2079,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2080,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Terrain Warp (x)"},{"id":2081,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Terrain Softness (x)"},{"id":2082,"flags":0,"minValue":0,"maxValue":2,"defaultValue":1.899999976158142,"name":"Offset Span"},{"id":2083,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.5,"name":"Aux PM Depth"},{"id":2084,"flags":0,"minValue":0,"maxValue":0.5,"defaultValue":0.10000000149011612,"name":"Min Radius"},{"id":2085,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.8999999761581421,"name":"Radius Span"},{"id":2086,"flags":0,"minValue":0,"maxValue":32,"defaultValue":8,"name":"HF Damping"},{"id":2092,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2093,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2094,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2095,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2096,"flags":4,"minValue":0.5,"maxValue":8,"defaultValue":2.200000047683716,"name":"Cutoff Offset (x)"},{"id":2097,"flags":4,"minValue":1,"maxValue":6,"defaultValue":1,"name":"Resonance"},{"id":2098,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Chorus Rate (x)"},{"id":2099,"flags":0,"minValue":0,"maxValue":1.399999976158142,"defaultValue":1,"name":"Chorus Depth (x)"},{"id":2100,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Saw 1' Level"},{"id":2101,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":1.5,"name":"Stereo Cutoff (x)"},{"id":2102,"flags":0,"minValue":0,"maxValue":0.6600000262260437,"defaultValue":0.33000001311302185,"name":"Crossfeed"},{"id":2103,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0,"name":"Chorus Floor"},{"id":2104,"flags":0,"minValue":36,"maxValue":126,"defaultValue":120,"name":"Cutoff Span (st)"},{"id":2105,"flags":4,"minValue":0.004999999888241291,"maxValue":1,"defaultValue":0.10000000149011612,"name":"Morph Response"},{"id":2108,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2109,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2110,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2111,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2112,"flags":0,"minValue":0.10000000149011612,"maxValue":0.8999999761581421,"defaultValue":0.5,"name":"Pulse Width"},{"id":2113,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"Sync Sweep"},{"id":2114,"flags":0,"minValue":0.10000000149011612,"maxValue":0.8999999761581421,"defaultValue":0.5099999904632568,"name":"PWM Low Ratio (x)"},{"id":2115,"flags":1,"minValue":2,"maxValue":8,"defaultValue":5,"name":"Bass Bits"},{"id":2116,"flags":1,"minValue":-3,"maxValue":1,"defaultValue":-1,"name":"Bass Octave (oct)"},{"id":2117,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":-1,"name":"Odd Voice Sign"},{"id":2124,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2125,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2126,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2127,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2128,"flags":0,"minValue":12,"maxValue":72,"defaultValue":48,"name":"Sync Range (st)"},{"id":2129,"flags":0,"minValue":-30,"maxValue":30,"defaultValue":1,"name":"Detune Beat (ct)"},{"id":2130,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.20000000298023224,"name":"Notch Depth"},{"id":2131,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.30000001192092896,"name":"Square Level"},{"id":2132,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Saw Level"},{"id":2133,"flags":4,"minValue":0.004999999888241291,"maxValue":0.5,"defaultValue":0.004999999888241291,"name":"Min Pulse Width"},{"id":2134,"flags":0,"minValue":0.800000011920929,"maxValue":1.5,"defaultValue":1.100000023841858,"name":"Saw PW Scale (x)"},{"id":2135,"flags":0,"minValue":0.20000000298023224,"maxValue":0.949999988079071,"defaultValue":0.5,"name":"Sync Onset"},{"id":2136,"flags":4,"minValue":1,"maxValue":32,"defaultValue":8,"name":"Square Fade (x)"},{"id":2137,"flags":0,"minValue":0.30000001192092896,"maxValue":0.949999988079071,"defaultValue":0.6600000262260437,"name":"Aux PW Onset"},{"id":2138,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":1,"name":"Aux Difference"},{"id":2140,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2141,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2142,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2143,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2144,"flags":0,"minValue":0.05000000074505806,"maxValue":0.6000000238418579,"defaultValue":0.46000000834465027,"name":"Fold Range"},{"id":2145,"flags":0,"minValue":0.30000001192092896,"maxValue":0.699999988079071,"defaultValue":0.5,"name":"Fold Bias"},{"id":2146,"flags":0,"minValue":-0.44999998807907104,"maxValue":0.44999998807907104,"defaultValue":0.44999998807907104,"name":"Skew Range"},{"id":2147,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Aux Fold"},{"id":2148,"flags":0,"minValue":0,"maxValue":0.20000000298023224,"defaultValue":0.029999999329447746,"name":"Fold Floor"},{"id":2149,"flags":0,"minValue":0.05000000074505806,"maxValue":0.949999988079071,"defaultValue":0.5,"name":"Aux Skew"},{"id":2156,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2157,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2158,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2159,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2160,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":2,"name":"Max Index"},{"id":2161,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Feedback Depth"},{"id":2162,"flags":0,"minValue":-12,"maxValue":12,"defaultValue":0,"name":"Ratio Detune (st)"},{"id":2163,"flags":1,"minValue":0,"maxValue":3,"defaultValue":1,"name":"Sub Octave"},{"id":2164,"flags":0,"minValue":0,"maxValue":0.8999999761581421,"defaultValue":0.5,"name":"Chaos Depth"},{"id":2165,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.05000000074505806,"name":"Feedback Tone"},{"id":2166,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Sub PM Depth"},{"id":2167,"flags":0,"minValue":1,"maxValue":3,"defaultValue":2,"name":"Index Curve"},{"id":2172,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2173,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2174,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2175,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2176,"flags":0,"minValue":24,"maxValue":96,"defaultValue":84,"name":"Formant Span (st)"},{"id":2177,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Formant Spread (st)"},{"id":2178,"flags":0,"minValue":24,"maxValue":120,"defaultValue":96,"name":"Z Span (st)"},{"id":2179,"flags":4,"minValue":2,"maxValue":60,"defaultValue":15,"name":"Window Squeeze (x)"},{"id":2180,"flags":4,"minValue":2,"maxValue":60,"defaultValue":14.5,"name":"Window Stretch (x)"},{"id":2181,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1,"name":"Carrier Bleed (x)"},{"id":2182,"flags":0,"minValue":0,"maxValue":60,"defaultValue":24,"name":"Formant Base (st)"},{"id":2183,"flags":0,"minValue":0,"maxValue":2,"defaultValue":1,"name":"Formant 2 Level (x)"},{"id":2184,"flags":0,"minValue":0,"maxValue":96,"defaultValue":24,"name":"Shape Taming (x)"},{"id":2185,"flags":4,"minValue":0.05000000074505806,"maxValue":1,"defaultValue":0.30000001192092896,"name":"Low Cut (x)"},{"id":2188,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2189,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2190,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2191,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2192,"flags":0,"minValue":0,"maxValue":48,"defaultValue":16,"name":"Bump Density"},{"id":2193,"flags":4,"minValue":0.25,"maxValue":8,"defaultValue":2,"name":"Max Slope"},{"id":2194,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Bump Phase"},{"id":2195,"flags":1,"minValue":4,"maxValue":24,"defaultValue":24,"name":"Partials"},{"id":2196,"flags":4,"minValue":0.0010000000474974513,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Min Slope"},{"id":2197,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.6000000238418579,"name":"Bump Narrowing"},{"id":2198,"flags":1,"minValue":0,"maxValue":4,"defaultValue":2,"name":"Peak Contrast"},{"id":2199,"flags":4,"minValue":0.00019999999494757503,"maxValue":1,"defaultValue":0.0010000000474974513,"name":"Spectral Rate"},{"id":2204,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2205,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2206,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2207,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2208,"flags":0,"minValue":0,"maxValue":7,"defaultValue":3,"name":"Step Zone"},{"id":2209,"flags":4,"minValue":1,"maxValue":64,"defaultValue":16,"name":"Step Sharpness (x)"},{"id":2210,"flags":4,"minValue":0.05000000074505806,"maxValue":8,"defaultValue":1,"name":"Tone (x)"},{"id":2211,"flags":1,"minValue":1,"maxValue":10,"defaultValue":5,"name":"Aux Bits"},{"id":2212,"flags":4,"minValue":0.10000000149011612,"maxValue":10,"defaultValue":1,"name":"Scan Speed (x)"},{"id":2213,"flags":4,"minValue":0.05000000074505806,"maxValue":5,"defaultValue":1,"name":"Knob Response (x)"},{"id":2220,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2221,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2222,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2223,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2224,"flags":0,"minValue":-0.30000001192092896,"maxValue":0.30000001192092896,"defaultValue":0,"name":"Crossover Shift"},{"id":2225,"flags":4,"minValue":5,"maxValue":200,"defaultValue":50,"name":"Crossfade Slope"},{"id":2226,"flags":4,"minValue":1,"maxValue":5,"defaultValue":2.1500000953674316,"name":"Organ Sweep"},{"id":2227,"flags":0,"minValue":0.20000000298023224,"maxValue":0.800000011920929,"defaultValue":0.5350000262260437,"name":"WT Scan Start"},{"id":2228,"flags":4,"minValue":1,"maxValue":6,"defaultValue":2.1500000953674316,"name":"WT Scan Span"},{"id":2229,"flags":0,"minValue":0.9700000286102295,"maxValue":1.0299999713897705,"defaultValue":1.003999948501587,"name":"Layer Detune (x)"},{"id":2230,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1,"name":"Fade Stagger (x)"},{"id":2231,"flags":0,"minValue":0,"maxValue":6,"defaultValue":3,"name":"Root Aux Gain"},{"id":2232,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.10000000149011612,"name":"Knob Response"},{"id":2236,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2237,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2238,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2239,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2240,"flags":4,"minValue":10,"maxValue":160,"defaultValue":40,"name":"Frame Rate (fps)"},{"id":2241,"flags":4,"minValue":0.5,"maxValue":6,"defaultValue":1.5,"name":"LPC Drive (x)"},{"id":2242,"flags":0,"minValue":0,"maxValue":48,"defaultValue":36,"name":"Formant Range (st)"},{"id":2243,"flags":4,"minValue":5,"maxValue":50,"defaultValue":20,"name":"Formant Q"},{"id":2244,"flags":0,"minValue":0,"maxValue":6,"defaultValue":2.5,"name":"SAM Shift Range (x)"},{"id":2245,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":2,"name":"LPC Clip"},{"id":2246,"flags":0,"minValue":0,"maxValue":90,"defaultValue":45,"name":"Stretch Slope (st)"},{"id":2247,"flags":4,"minValue":200,"maxValue":3000,"defaultValue":800,"name":"Glottal Tone (Hz)"},{"id":2248,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"SAM Buzz Cutoff (x)"},{"id":2252,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2253,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2254,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2255,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2256,"flags":0,"minValue":0,"maxValue":90,"defaultValue":48,"name":"Pitch Spread (st)"},{"id":2257,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Detune"},{"id":2258,"flags":4,"minValue":0.05000000074505806,"maxValue":2,"defaultValue":0.25,"name":"Grain Size"},{"id":2259,"flags":4,"minValue":0.10000000149011612,"maxValue":10,"defaultValue":1,"name":"Grain Rate (x)"},{"id":2260,"flags":4,"minValue":1,"maxValue":64,"defaultValue":16,"name":"Burst Speed"},{"id":2261,"flags":0,"minValue":0.4000000059604645,"maxValue":1,"defaultValue":0.800000011920929,"name":"Burst Decay"},{"id":2262,"flags":0,"minValue":0.800000011920929,"maxValue":1,"defaultValue":0.9700000286102295,"name":"Size Stagger"},{"id":2263,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1.5,"name":"Grain Jitter"},{"id":2264,"flags":0,"minValue":1,"maxValue":4,"defaultValue":3,"name":"Spread Curve"},{"id":2268,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2269,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2270,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2271,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2272,"flags":0,"minValue":-48,"maxValue":48,"defaultValue":0,"name":"Clock Floor (st)"},{"id":2273,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Band Spread (st)"},{"id":2274,"flags":0,"minValue":60,"maxValue":128,"defaultValue":120,"name":"Resonance Span (st)"},{"id":2275,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Filter Mode Shift"},{"id":2276,"flags":0,"minValue":-1,"maxValue":1,"defaultValue":0,"name":"Band Balance"},{"id":2277,"flags":0,"minValue":96,"maxValue":136,"defaultValue":128,"name":"Clock Ceiling (st)"},{"id":2278,"flags":4,"minValue":0.20000000298023224,"maxValue":2,"defaultValue":0.5,"name":"Q Floor"},{"id":2279,"flags":0,"minValue":0,"maxValue":1,"defaultValue":1,"name":"Clock 2 Tracking"},{"id":2284,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2285,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2286,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2287,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2288,"flags":0,"minValue":0,"maxValue":96,"defaultValue":48,"name":"Pitch Spread (st)"},{"id":2289,"flags":0,"minValue":60,"maxValue":132,"defaultValue":120,"name":"Resonance Span (st)"},{"id":2290,"flags":0,"minValue":24,"maxValue":96,"defaultValue":72,"name":"Density Span (st)"},{"id":2291,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.800000011920929,"name":"Reverb Mix"},{"id":2292,"flags":1,"minValue":1,"maxValue":16,"defaultValue":6,"name":"Particles"},{"id":2293,"flags":0,"minValue":36,"maxValue":84,"defaultValue":60,"name":"Density Base (st)"},{"id":2294,"flags":4,"minValue":0.25,"maxValue":16,"defaultValue":1,"name":"Post LP Ratio (x)"},{"id":2295,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":0.5,"name":"Post LP Q"},{"id":2296,"flags":4,"minValue":200,"maxValue":16000,"defaultValue":12000,"name":"Pitch Ceiling (Hz)"},{"id":2297,"flags":0,"minValue":0,"maxValue":0.699999988079071,"defaultValue":0.5,"name":"Reverb Decay"},{"id":2298,"flags":0,"minValue":0.30000001192092896,"maxValue":0.800000011920929,"defaultValue":0.625,"name":"Reverb Diffusion"},{"id":2299,"flags":0,"minValue":0.10000000149011612,"maxValue":1,"defaultValue":0.75,"name":"Reverb Brightness"},{"id":2300,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2301,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2302,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2303,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2304,"flags":0,"minValue":24,"maxValue":96,"defaultValue":60,"name":"Decay Span (st)"},{"id":2305,"flags":0,"minValue":0,"maxValue":48,"defaultValue":24,"name":"Brightness Span (st)"},{"id":2306,"flags":0,"minValue":-0.949999988079071,"maxValue":0.949999988079071,"defaultValue":-0.6179999709129333,"name":"Stiffness"},{"id":2307,"flags":4,"minValue":0.10000000149011612,"maxValue":4,"defaultValue":1,"name":"Burst Length (cyc)"},{"id":2308,"flags":4,"minValue":1,"maxValue":16,"defaultValue":4,"name":"Exciter Ratio (x)"},{"id":2309,"flags":0,"minValue":24,"maxValue":96,"defaultValue":72,"name":"Exciter Range (st)"},{"id":2310,"flags":0,"minValue":0,"maxValue":24,"defaultValue":12,"name":"Damping Floor (st)"},{"id":2311,"flags":0,"minValue":0.019999999552965164,"maxValue":0.25,"defaultValue":0.22499999403953552,"name":"Stretch"},{"id":2312,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.10000000149011612,"name":"Jitter Depth"},{"id":2313,"flags":0,"minValue":0,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Buzz Depth"},{"id":2314,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.25,"name":"Accent Tone"},{"id":2315,"flags":4,"minValue":1,"maxValue":16,"defaultValue":8,"name":"Bow Level"},{"id":2316,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2317,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2318,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2319,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2320,"flags":0,"minValue":0,"maxValue":0.5,"defaultValue":0.014999999664723873,"name":"Strike Position"},{"id":2321,"flags":4,"minValue":50,"maxValue":5000,"defaultValue":500,"name":"Decay Base"},{"id":2322,"flags":0,"minValue":0.8500000238418579,"maxValue":1,"defaultValue":0.9800000190734863,"name":"Stiffness Decay"},{"id":2323,"flags":4,"minValue":0.009999999776482582,"maxValue":1,"defaultValue":0.15000000596046448,"name":"High Mode Sustain"},{"id":2324,"flags":0,"minValue":24,"maxValue":96,"defaultValue":60,"name":"Mallet Range (st)"},{"id":2325,"flags":4,"minValue":0.5,"maxValue":4,"defaultValue":1.5,"name":"Mallet Q"},{"id":2326,"flags":4,"minValue":0.029999999329447746,"maxValue":0.5,"defaultValue":0.11999999731779099,"name":"Strike Level"},{"id":2327,"flags":1,"minValue":1,"maxValue":8,"defaultValue":3,"name":"Anchor Partial"},{"id":2328,"flags":1,"minValue":4,"maxValue":24,"defaultValue":24,"name":"Modes"},{"id":2329,"flags":4,"minValue":1,"maxValue":16,"defaultValue":4,"name":"Bow Level"},{"id":2330,"flags":0,"minValue":40,"maxValue":100,"defaultValue":79.69999694824219,"name":"Decay Span"},{"id":2331,"flags":4,"minValue":0.0010000000474974513,"maxValue":1,"defaultValue":0.009999999776482582,"name":"Structure Slew"},{"id":2332,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2333,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2334,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2335,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2336,"flags":4,"minValue":0.20000000298023224,"maxValue":5,"defaultValue":1,"name":"Click Width (ms)"},{"id":2337,"flags":0,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Click Level"},{"id":2338,"flags":4,"minValue":0.05000000074505806,"maxValue":2,"defaultValue":0.20000000298023224,"name":"Click Tail (ms)"},{"id":2339,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.07999999821186066,"name":"Click Leak"},{"id":2340,"flags":4,"minValue":1,"maxValue":30,"defaultValue":6,"name":"Attack FM Time (ms)"},{"id":2341,"flags":0,"minValue":0,"maxValue":4,"defaultValue":1.7000000476837158,"name":"Attack FM Depth"},{"id":2342,"flags":0,"minValue":0,"maxValue":0.30000001192092896,"defaultValue":0.07999999821186066,"name":"Self FM Depth"},{"id":2343,"flags":0,"minValue":0,"maxValue":2,"defaultValue":0.800000011920929,"name":"Retrigger Bump"},{"id":2344,"flags":4,"minValue":300,"maxValue":5000,"defaultValue":1500,"name":"Resonance"},{"id":2345,"flags":0,"minValue":0,"maxValue":1,"defaultValue":0.5,"name":"Drive Floor"},{"id":2346,"flags":0,"minValue":0,"maxValue":8,"defaultValue":3.5,"name":"Aux FM Depth"},{"id":2347,"flags":4,"minValue":1,"maxValue":30,"defaultValue":5,"name":"Aux Transient (ms)"},{"id":2348,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2349,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2350,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2351,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2352,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Shell Stretch (x)"},{"id":2353,"flags":4,"minValue":4,"maxValue":40,"defaultValue":16,"name":"Wire Tone (x)"},{"id":2354,"flags":0,"minValue":24,"maxValue":72,"defaultValue":50,"name":"Wire Decay Span (st)"},{"id":2355,"flags":4,"minValue":1,"maxValue":3,"defaultValue":1.4700000286102295,"name":"Aux Body Ratio (x)"},{"id":2356,"flags":4,"minValue":500,"maxValue":8000,"defaultValue":2000,"name":"Shell Q"},{"id":2357,"flags":4,"minValue":0.05000000074505806,"maxValue":1,"defaultValue":0.25,"name":"Overtone Decay"},{"id":2358,"flags":4,"minValue":0.20000000298023224,"maxValue":5,"defaultValue":1,"name":"Click Width (ms)"},{"id":2359,"flags":0,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Click Level"},{"id":2360,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"Shell Drive (x)"},{"id":2361,"flags":0,"minValue":0,"maxValue":8,"defaultValue":4,"name":"Aux FM Depth"},{"id":2362,"flags":4,"minValue":1,"maxValue":40,"defaultValue":7,"name":"Aux FM Time (ms)"},{"id":2363,"flags":0,"minValue":0,"maxValue":150,"defaultValue":40,"name":"Aux Hold (ms)"},{"id":2364,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2365,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2366,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2367,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"},{"id":2368,"flags":4,"minValue":0.5,"maxValue":8,"defaultValue":2,"name":"Metal Pitch (x)"},{"id":2369,"flags":0,"minValue":48,"maxValue":108,"defaultValue":84,"name":"Decay Span (st)"},{"id":2370,"flags":4,"minValue":50,"maxValue":1000,"defaultValue":150,"name":"Tone Base (Hz)"},{"id":2371,"flags":4,"minValue":0.5,"maxValue":10,"defaultValue":3,"name":"Band Q"},{"id":2372,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Cluster Spread (x)"},{"id":2373,"flags":0,"minValue":36,"maxValue":96,"defaultValue":72,"name":"Tone Span (st)"},{"id":2374,"flags":4,"minValue":0.25,"maxValue":4,"defaultValue":1,"name":"HPF Ratio (x)"},{"id":2375,"flags":4,"minValue":2,"maxValue":64,"defaultValue":16,"name":"Noise Clock (x)"},{"id":2376,"flags":0,"minValue":0,"maxValue":1.5,"defaultValue":0.5,"name":"Choke Level"},{"id":2377,"flags":0,"minValue":0,"maxValue":60,"defaultValue":36,"name":"Choke Span (st)"},{"id":2378,"flags":4,"minValue":0.25,"maxValue":2,"defaultValue":1,"name":"Ring Mod Upper (x)"},{"id":2379,"flags":4,"minValue":0.0010000000474974513,"maxValue":0.10000000149011612,"defaultValue":0.009999999776482582,"name":"Ring Mod Knee"},{"id":2380,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":0,"name":"Slot A"},{"id":2381,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":1,"name":"Slot B"},{"id":2382,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":2,"name":"Slot C"},{"id":2383,"flags":1,"minValue":-1,"maxValue":11,"defaultValue":3,"name":"Slot D"}]`), Br = {
  parameters: Ir
}, Jl = Br.parameters, Zt = new Map(Jl.map((e) => [e.id, e])), _ = {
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
}, Qi = 1, Nr = 4, Ga = (e, a) => 100 + 16 * e + a, Zi = (e, a) => 200 + 16 * e + a, Sa = (e, a) => 1e3 + 16 * e + a, At = [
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
], Hr = [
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
], pl = ["A", "B", "C", "D"], es = (e, a) => 2e3 + 16 * e + a, Mt = (e, a) => es(e, 12 + a), Kr = 9;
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
const Ln = ["1/32", "1/16T", "1/16", "1/8T", "1/8", "1/4T", "1/4", "1/2", "1 bar", "2 bar", "4 bar"], jr = ["Sine", "Triangle", "Saw", "Square", "Random"];
function ts() {
  const e = {};
  for (const a of Jl) e[a.id] = a.defaultValue;
  return e;
}
function Tl(e, a) {
  const t = Zt.get(e);
  if (!t || !Number.isFinite(a)) return NaN;
  let l = Math.min(t.maxValue, Math.max(t.minValue, a));
  return t.flags & 1 && (l = Math.round(l)), l;
}
function Rn(e) {
  const a = typeof e == "string" ? JSON.parse(e) : e, t = a && typeof a == "object" && "values" in a ? a.values : a;
  if (!t || typeof t != "object") throw new Error("Plaits state must be an object of parameter values");
  const l = ts();
  for (const [n, i] of Object.entries(t)) {
    const s = Tl(Number(n), Number(i));
    Number.isNaN(s) || (l[Number(n)] = s);
  }
  return l;
}
function $n(e, a) {
  const t = {};
  for (const l of Jl) {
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
function Wr(e, a) {
  return e = Math.min(1, Math.max(0, e)), a >= 0 ? 1 - Math.pow(1 - e, 1 + 3 * a) : Math.pow(e, 1 - 3 * a);
}
function Te(e) {
  const a = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/i.exec(e.replace(",", "."));
  if (!a) return NaN;
  const t = Number(a[0]);
  return /^\s*k/i.test(e.slice(a.index + a[0].length)) ? t * 1e3 : t;
}
const Ge = {
  format: (e) => `${Math.round(e * 100)}%`,
  parse: (e) => Te(e) / 100
}, Pt = {
  format: (e) => `${e > 0 ? "+" : ""}${Math.round(e * 100)}`,
  parse: (e) => Te(e) / 100
}, at = {
  format: (e) => e < 1e3 ? `${e.toFixed(e < 10 ? 1 : 0)} ms` : `${(e / 1e3).toFixed(2)} s`,
  // "250", "250 ms", "1.5 s"
  parse: (e) => {
    const a = e.replace(/[-+\d.,\s]/g, "").toLowerCase();
    return a === "s" || a === "sec" ? Te(e) * 1e3 : Te(e);
  }
}, Gr = { format: (e) => `${e > 0 ? "+" : ""}${e} st`, parse: Te }, Ur = { format: (e) => `${e > 0 ? "+" : ""}${Math.round(e)} ct`, parse: Te }, zr = {
  format: (e) => e <= 0 ? "-inf" : `${(20 * Math.log10(e)).toFixed(1)} dB`,
  parse: (e) => /inf/i.test(e) ? 0 : Math.pow(10, Te(e) / 20)
}, qr = { format: (e) => `${e < 10 ? e.toFixed(2) : e.toFixed(1)} Hz`, parse: Te }, Jr = { format: (e) => `${Math.round(e * 360)}°`, parse: (e) => Te(e) / 360 }, Yr = {
  format: (e) => Math.abs(e) < 5e-3 ? "Both" : e < 0 ? `Out ${Math.round(-e * 100)}` : `Aux ${Math.round(e * 100)}`,
  // "both", "out 30", "aux 30", or a signed -100..100
  parse: (e) => {
    if (/both/i.test(e)) return 0;
    const a = Math.abs(Te(e)) / 100;
    return /out/i.test(e) ? -a : /aux/i.test(e) ? a : Te(e) / 100;
  }
}, Xr = {
  format: (e) => Ln[e] ?? "",
  parse: (e) => {
    const a = e.replace(/\s+/g, "").toLowerCase(), t = Ln.findIndex((l) => l.replace(/\s+/g, "").toLowerCase() === a);
    return t < 0 ? NaN : t;
  }
};
function Qr(e, a = !1) {
  return {
    format: (t) => {
      const l = Math.abs(t), n = a || l >= 100 ? t.toFixed(0) : l >= 10 ? t.toFixed(1) : l >= 1 ? t.toFixed(2) : t.toFixed(3);
      return e ? `${n} ${e}` : n;
    },
    parse: Te
  };
}
const ia = Symbol("plaits-editor");
function Zr(e) {
  const a = /* @__PURE__ */ zt(ts()), t = /* @__PURE__ */ Ae("Init"), l = /* @__PURE__ */ Ae(0), n = /* @__PURE__ */ Ae("matrix"), i = /* @__PURE__ */ Ae(null), s = /* @__PURE__ */ new Map();
  let u = !1, r = 1, c = null;
  function f() {
    if (u = !1, !s.size) return;
    const h = [...s].map(([S, M]) => ({ id: S, value: M }));
    s.clear(), e.parameters(h, c ?? r++);
  }
  function m(h) {
    for (const [S, M] of Object.entries(h)) a[Number(S)] = M;
  }
  return {
    values: a,
    presetName: t,
    activity: l,
    tab: n,
    history: i,
    requestHistory: (h) => e.history(h),
    /** Start of a continuous edit (a knob or matrix drag): its reports share one gesture id. */
    beginGesture() {
      f(), c = r++;
    },
    endGesture() {
      f(), c = null;
    },
    get(h) {
      return a[h];
    },
    /** A user edit: stored and reported to the host (batched per task). */
    set(h, S) {
      const M = Tl(h, S);
      Number.isNaN(M) || a[h] === M || (a[h] = M, s.set(h, M), u || (u = !0, queueMicrotask(f)));
    },
    /** Total matrix depth on a target row, for the knob rings. */
    targetDepth(h) {
      let S = 0;
      for (let M = 0; M < At.length; ++M) S += Math.abs(a[Sa(h, M)]);
      return S * a[_.modAmount];
    },
    /** A user-chosen whole patch: replaces everything and reports it. */
    applyPreset(h) {
      s.clear(), m(Rn(h)), t.value = h.name ?? "Untitled", e.preset($n(a, t.value));
    },
    // Host-facing, silent.
    loadState(h) {
      m(Rn(h));
      const S = typeof h == "string" ? JSON.parse(h) : h;
      t.value = S && typeof S.name == "string" ? S.name : "Untitled";
    },
    setParameters(h) {
      for (const { id: S, value: M } of h) {
        if (!Zt.has(S)) continue;
        const p = Tl(S, M);
        Number.isNaN(p) || (a[S] = p);
      }
    },
    getState() {
      return $n(a, t.value);
    },
    getParameterValues() {
      const h = {};
      for (const [S, M] of Object.entries(a)) h[S] = M;
      return h;
    }
  };
}
const eo = 200, ao = 10;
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
    n = r.clientY, i += (r.shiftKey ? c / ao : c) / eo, a(i);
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
const to = ["title"], lo = ["width", "height", "viewBox", "tabindex", "aria-disabled", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"], no = ["stroke-width", "d"], io = ["stroke-width", "d"], so = ["stroke-width", "d"], uo = ["cx", "cy", "r"], ro = ["x1", "y1", "x2", "y2"], oo = { class: "kname" }, fo = {
  key: 0,
  class: "ksub"
}, co = ["aria-label", "onKeydown"], ae = /* @__PURE__ */ Va({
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
    const a = e, t = ke(ia), l = ie(() => Zt.get(a.id)), n = ie(() => t.values[a.id]), i = ie(() => (l.value.flags & Qi) !== 0), s = ie(() => a.curve ?? (l.value.flags & Nr ? "log" : void 0));
    function u(O) {
      const { minValue: j, maxValue: se } = l.value;
      return s.value === "pow" ? Math.cbrt(Math.max(0, (O - j) / (se - j))) : s.value === "log" ? Math.log(O / j) / Math.log(se / j) : (O - j) / (se - j);
    }
    function r(O) {
      const { minValue: j, maxValue: se } = l.value;
      return O = Math.min(1, Math.max(0, O)), s.value === "pow" ? j + (se - j) * O * O * O : s.value === "log" ? j * Math.pow(se / j, O) : j + (se - j) * O;
    }
    const c = ie(() => a.size === "big" ? 46 : a.size === "small" ? 26 : 32), f = ie(() => c.value + 8), m = ie(() => a.size === "big" ? 4 : 3), h = ie(() => ua + Math.min(1, Math.max(0, u(n.value))) * (Na - ua)), S = ie(() => {
      const O = f.value / 2, j = c.value / 2, se = m.value, pa = l.value.minValue < 0 && l.value.maxValue > 0 ? ua + u(0) * (Na - ua) : ua;
      let ga = "";
      if (a.target !== void 0) {
        const Z = t.targetDepth(a.target) * (a.ringScale ?? 1) * (Na - ua);
        Z > 0 && (ga = gl(O, O, j + se + 1, Math.max(ua, h.value - Z), Math.min(Na, h.value + Z)));
      }
      const [Aa, La] = Bt(O, O, j * 0.55, h.value), [mt, de] = Bt(O, O, j - se, h.value);
      return { c: O, r: j, w: se, track: gl(O, O, j, ua, Na), value: gl(O, O, j, pa, h.value), mod: ga, ptr: { x1: Aa, y1: La, x2: mt, y2: de } };
    }), M = /* @__PURE__ */ Ae(!1);
    function p(O) {
      if (O.button !== 0 || a.disabled) return;
      if (O.altKey) {
        t.set(a.id, l.value.defaultValue);
        return;
      }
      const j = u(n.value);
      M.value = !0, t.beginGesture(), ls(O, (se) => t.set(a.id, r(j + se)), () => {
        M.value = !1, t.endGesture();
      });
    }
    function w(O) {
      if (a.disabled) return;
      const j = O.key === "PageUp" || O.key === "PageDown" ? 0.1 : O.shiftKey ? 1e-3 : 0.01, se = O.key === "ArrowUp" || O.key === "ArrowRight" || O.key === "PageUp" ? 1 : O.key === "ArrowDown" || O.key === "ArrowLeft" || O.key === "PageDown" ? -1 : 0;
      if (se)
        t.set(a.id, i.value && j !== 0.1 ? n.value + se : r(u(n.value) + se * j));
      else if (O.key === "Home") t.set(a.id, l.value.minValue);
      else if (O.key === "End") t.set(a.id, l.value.maxValue);
      else if (O.key === "Delete" || O.key === "Backspace") t.set(a.id, l.value.defaultValue);
      else if (O.key === "Enter") D();
      else return;
      O.preventDefault();
    }
    const x = /* @__PURE__ */ Ae(!1), T = /* @__PURE__ */ Ae(""), N = /* @__PURE__ */ Ae();
    async function D() {
      var O, j;
      a.disabled || (T.value = a.display.format(n.value), x.value = !0, await Wl(), (O = N.value) == null || O.focus(), (j = N.value) == null || j.select());
    }
    function G() {
      if (!x.value) return;
      x.value = !1;
      const O = a.display.parse(T.value);
      Number.isFinite(O) && t.set(a.id, O);
    }
    function _e() {
      x.value = !1;
    }
    return (O, j) => (L(), I("div", {
      class: fa(["knob", { big: e.size === "big", dragging: M.value, off: e.disabled }]),
      title: e.disabled ? e.disabledTitle : void 0
    }, [
      (L(), I("svg", {
        class: "dial",
        width: f.value,
        height: f.value,
        viewBox: `0 0 ${f.value} ${f.value}`,
        tabindex: e.disabled ? -1 : 0,
        "aria-disabled": e.disabled || void 0,
        role: "slider",
        "aria-label": e.name,
        "aria-valuemin": l.value.minValue,
        "aria-valuemax": l.value.maxValue,
        "aria-valuenow": n.value,
        "aria-valuetext": e.display.format(n.value),
        onPointerdown: p,
        onDblclick: D,
        onKeydown: w
      }, [
        A("path", {
          class: "trk",
          "stroke-width": S.value.w,
          d: S.value.track
        }, null, 8, no),
        A("path", {
          class: "val",
          "stroke-width": S.value.w,
          d: S.value.value
        }, null, 8, io),
        S.value.mod ? (L(), I("path", {
          key: 0,
          class: "modarc",
          "stroke-width": S.value.w - 1,
          d: S.value.mod
        }, null, 8, so)) : Da("", !0),
        A("circle", {
          class: "cap",
          cx: S.value.c,
          cy: S.value.c,
          r: S.value.r - S.value.w - 2
        }, null, 8, uo),
        A("line", {
          class: "ptr",
          x1: S.value.ptr.x1,
          y1: S.value.ptr.y1,
          x2: S.value.ptr.x2,
          y2: S.value.ptr.y2
        }, null, 8, ro)
      ], 40, lo)),
      A("div", oo, Y(e.name), 1),
      e.sub !== void 0 ? (L(), I("div", fo, Y(e.sub), 1)) : Da("", !0),
      x.value ? bi((L(), I("input", {
        key: 1,
        ref_key: "input",
        ref: N,
        "onUpdate:modelValue": j[0] || (j[0] = (se) => T.value = se),
        class: "kval kedit",
        "aria-label": `${e.name} value`,
        onKeydown: [
          It(et(G, ["prevent"]), ["enter"]),
          It(et(_e, ["prevent"]), ["escape"])
        ],
        onBlur: G
      }, null, 40, co)), [
        [Xi, T.value]
      ]) : (L(), I("div", {
        key: 2,
        class: "kval",
        onDblclick: D
      }, Y(e.display.format(n.value)), 33))
    ], 10, to));
  }
}), mo = { class: "mcard" }, Vo = ["value", "aria-label"], po = ["value"], go = ["viewBox"], ho = ["d"], xo = ["d"], bo = { class: "row" }, hl = 340, Ha = 64, vo = /* @__PURE__ */ Va({
  __name: "EnvCard",
  props: {
    index: {},
    name: {}
  },
  setup(e) {
    const a = e, t = ke(ia), l = (s) => Ga(a.index, s), n = [[0, "Hold sustain"], [1, "Trigger (one-shot)"], [2, "Loop"]], i = ie(() => {
      const s = (x) => t.values[l(x)], u = s(re.attack), r = s(re.decay), c = s(re.sustain), f = s(re.release), m = s(re.loop) === 1 ? 0 : Math.max(60, 0.25 * (u + r + f)), h = hl / (u + r + m + f || 1), S = (x) => Ha - 4 - x * (Ha - 8), M = [], p = (x, T, N, D, G, _e) => {
        for (let O = 0; O <= _e; O++) {
          const j = O / _e;
          M.push([(x + j * T) * h, S(N + (D - N) * Wr(j, G))]);
        }
      };
      p(0, u, 0, 1, s(re.attackSlope), 16), p(u, r, 1, c, s(re.decaySlope), 32), M.push([(u + r + m) * h, S(c)]), p(u + r + m, f, c, 0, s(re.releaseSlope), 32);
      const w = M.map((x, T) => `${T ? "L" : "M"}${x[0].toFixed(1)} ${x[1].toFixed(1)}`).join("");
      return { path: w, area: `${w}L${hl} ${Ha - 4}L0 ${Ha - 4}Z` };
    });
    return (s, u) => (L(), I("div", mo, [
      A("header", null, [
        A("span", null, Y(e.name), 1),
        A("select", {
          value: g(t).values[l(g(re).loop)],
          "aria-label": `${e.name} loop mode`,
          onChange: u[0] || (u[0] = (r) => g(t).set(l(g(re).loop), Number(r.target.value)))
        }, [
          (L(), I(q, null, pe(n, ([r, c]) => A("option", {
            key: r,
            value: r
          }, Y(c), 9, po)), 64))
        ], 40, Vo)
      ]),
      (L(), I("svg", {
        class: "plot",
        viewBox: `0 0 ${hl} ${Ha}`,
        preserveAspectRatio: "none"
      }, [
        A("path", {
          class: "area",
          d: i.value.area
        }, null, 8, ho),
        A("path", {
          class: "curve",
          d: i.value.path
        }, null, 8, xo)
      ], 8, go)),
      A("div", bo, [
        K(ae, {
          id: l(g(re).attack),
          name: "Attack",
          curve: "pow",
          display: g(at)
        }, null, 8, ["id", "display"]),
        K(ae, {
          id: l(g(re).decay),
          name: "Decay",
          curve: "pow",
          display: g(at)
        }, null, 8, ["id", "display"]),
        K(ae, {
          id: l(g(re).sustain),
          name: "Sustain",
          display: g(Ge)
        }, null, 8, ["id", "display"]),
        K(ae, {
          id: l(g(re).release),
          name: "Release",
          curve: "pow",
          display: g(at)
        }, null, 8, ["id", "display"]),
        K(ae, {
          id: l(g(re).attackSlope),
          name: "A slope",
          size: "small",
          display: g(Pt)
        }, null, 8, ["id", "display"]),
        K(ae, {
          id: l(g(re).decaySlope),
          name: "D slope",
          size: "small",
          display: g(Pt)
        }, null, 8, ["id", "display"]),
        K(ae, {
          id: l(g(re).releaseSlope),
          name: "R slope",
          size: "small",
          display: g(Pt)
        }, null, 8, ["id", "display"])
      ])
    ]));
  }
}), yo = {
  key: 0,
  class: "internals"
}, _o = { class: "slots" }, So = { class: "slotname" }, wo = ["value", "aria-label", "onChange"], Co = ["value"], Ao = { class: "igrid" }, Mo = {
  key: 0,
  class: "badge"
}, Po = {
  key: 1,
  class: "lbl"
}, ko = /* @__PURE__ */ Va({
  __name: "InternalsTab",
  setup(e) {
    const a = ke(ia), t = ie(() => a.values[_.engine]), l = ie(() => as(t.value)), n = ie(() => {
      const s = /* @__PURE__ */ new Map();
      return pl.forEach((u, r) => {
        const c = a.values[Mt(t.value, r)];
        c >= 0 && !s.has(c) && s.set(c, r);
      }), s;
    });
    function i(s, u) {
      a.set(Mt(t.value, s), Number(u.target.value));
    }
    return (s, u) => l.value.length ? (L(), I("div", yo, [
      A("div", _o, [
        (L(!0), I(q, null, pe(g(pl), (r, c) => (L(), I("label", {
          key: r,
          class: "slot"
        }, [
          A("span", So, Y(r), 1),
          A("select", {
            value: g(a).values[g(Mt)(t.value, c)],
            "aria-label": `Internal ${r}`,
            onChange: (f) => i(c, f)
          }, [
            u[0] || (u[0] = A("option", { value: -1 }, "—", -1)),
            (L(!0), I(q, null, pe(l.value, (f) => (L(), I("option", {
              key: f.k,
              value: f.k
            }, Y(f.name), 9, Co))), 128))
          ], 40, wo)
        ]))), 128))
      ]),
      A("div", Ao, [
        (L(!0), I(q, null, pe(l.value, (r) => (L(), I("div", {
          key: `${t.value}-${r.k}`,
          class: "icell"
        }, [
          n.value.has(r.k) ? (L(), I("span", Mo, Y(g(pl)[n.value.get(r.k)]), 1)) : Da("", !0),
          K(ae, {
            id: r.id,
            name: r.name,
            display: g(Qr)(r.unit, (r.info.flags & g(Qi)) !== 0),
            target: n.value.has(r.k) ? g(Kr) + n.value.get(r.k) : void 0
          }, null, 8, ["id", "name", "display", "target"])
        ]))), 128))
      ])
    ])) : (L(), I("div", Po, "—"));
  }
}), Eo = { class: "mcard" }, To = { class: "row" }, Fo = ["value", "aria-label"], Do = ["value"], Oo = ["aria-pressed"], Lo = ["aria-pressed"], Ro = ["viewBox"], $o = ["y1", "y2"], Io = ["d"], Bo = { class: "row" }, xl = 340, Ka = 64, No = /* @__PURE__ */ Va({
  __name: "LfoCard",
  props: {
    index: {}
  },
  setup(e) {
    const a = e, t = ke(ia), l = (u) => Zi(a.index, u), n = ie(() => t.values[l(me.sync)] > 0.5), i = (u) => t.set(l(u), t.values[l(u)] > 0.5 ? 0 : 1), s = ie(() => {
      const u = (M) => t.values[l(M)], r = u(me.shape), c = u(me.phase), f = u(me.amount), m = Math.min(0.98, Math.max(0.02, u(me.skew))), h = [0.6, -0.4, 0.9, -0.8, 0.1, 0.5, -0.2, -0.7, 0.3], S = [];
      for (let M = 0; M <= 200; M++) {
        const p = M / 200, w = (p * 2 + c) % 1, x = w < m ? 0.5 * w / m : 0.5 + 0.5 * (w - m) / (1 - m);
        let T;
        r === 0 ? T = Math.sin(2 * Math.PI * x) : r === 1 ? T = x < 0.5 ? 4 * x - 1 : 3 - 4 * x : r === 2 ? T = 1 - 2 * x : r === 3 ? T = w < m ? 1 : -1 : T = h[Math.floor((p * 2 + c) * 4) % h.length], S.push(`${M ? "L" : "M"}${(p * xl).toFixed(1)} ${(Ka / 2 - T * f * (Ka / 2 - 5)).toFixed(1)}`);
      }
      return S.join("");
    });
    return (u, r) => (L(), I("div", Eo, [
      A("header", null, [
        A("span", null, "LFO " + Y(e.index + 1), 1),
        A("span", To, [
          A("select", {
            value: g(t).values[l(g(me).shape)],
            "aria-label": `LFO ${e.index + 1} shape`,
            onChange: r[0] || (r[0] = (c) => g(t).set(l(g(me).shape), Number(c.target.value)))
          }, [
            (L(!0), I(q, null, pe(g(jr), (c, f) => (L(), I("option", {
              key: f,
              value: f
            }, Y(c), 9, Do))), 128))
          ], 40, Fo),
          A("button", {
            class: "pill",
            "aria-pressed": n.value,
            onClick: r[1] || (r[1] = (c) => i(g(me).sync))
          }, "Sync", 8, Oo),
          A("button", {
            class: "pill",
            "aria-pressed": g(t).values[l(g(me).retrigger)] > 0.5,
            onClick: r[2] || (r[2] = (c) => i(g(me).retrigger))
          }, "Retrig", 8, Lo)
        ])
      ]),
      (L(), I("svg", {
        class: "plot",
        viewBox: `0 0 ${xl} ${Ka}`,
        preserveAspectRatio: "none"
      }, [
        A("line", {
          class: "mid",
          x1: "0",
          x2: xl,
          y1: Ka / 2,
          y2: Ka / 2
        }, null, 8, $o),
        A("path", {
          class: "curve",
          d: s.value
        }, null, 8, Io)
      ], 8, Ro)),
      A("div", Bo, [
        n.value ? (L(), ut(ae, {
          key: 0,
          id: l(g(me).division),
          name: "Rate",
          display: g(Xr)
        }, null, 8, ["id", "display"])) : (L(), ut(ae, {
          key: 1,
          id: l(g(me).rate),
          name: "Rate",
          curve: "log",
          display: g(qr)
        }, null, 8, ["id", "display"])),
        K(ae, {
          id: l(g(me).amount),
          name: "Amount",
          display: g(Ge)
        }, null, 8, ["id", "display"]),
        K(ae, {
          id: l(g(me).skew),
          name: "Shape",
          display: g(Ge)
        }, null, 8, ["id", "display"]),
        K(ae, {
          id: l(g(me).phase),
          name: "Phase",
          display: g(Jr)
        }, null, 8, ["id", "display"]),
        K(ae, {
          id: l(g(me).fadeIn),
          name: "Fade in",
          curve: "pow",
          display: g(at)
        }, null, 8, ["id", "display"])
      ])
    ]));
  }
}), Fl = [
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
], Ho = [
  { label: "Pitched", engines: [8, 9, 10, 11, 12, 13, 14, 15] },
  { label: "Perc", engines: [16, 17, 18, 19, 20, 21, 22, 23] },
  { label: "FW 1.2", engines: [0, 1, 2, 3, 4, 5, 6, 7] }
], Ko = (e) => e >= 2 && e <= 4 || e >= 19, jo = 6, Wo = 7, Go = 8;
function ns(e) {
  const a = e[_.engine], t = Fl[a], l = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  if (t && !t.accent) {
    const s = `${t.short} ignores Accent. It shapes struck engines (drums, modal, string), 6-op FM velocity and the speech word banks.`;
    l.set(_.accent, s), n.set(jo, s);
  }
  const i = e[_.lpgMode] !== 0 ? "The low-pass gate runs only in Vactrol mode." : Ko(a) ? `${(t == null ? void 0 : t.short) ?? "This engine"} makes its own envelope and bypasses the low-pass gate.` : null;
  return i && (l.set(_.lpgColour, i), l.set(_.lpgDecay, i), n.set(Wo, i), n.set(Go, i)), e[_.voiceMode] === 0 && l.set(_.glide, "Glide applies to Mono and Legato voicing."), { params: l, targets: n };
}
const Uo = { class: "mx" }, zo = ["colspan"], qo = ["title"], Jo = {
  key: 0,
  class: "sub"
}, Yo = {
  key: 1,
  class: "sub"
}, Xo = ["title", "aria-label", "aria-valuenow", "onPointerdown", "onDblclick", "onKeydown"], Qo = ["aria-label", "onKeydown", "onBlur"], Zo = { class: "t" }, ef = { class: "mxfoot" }, af = /* @__PURE__ */ Va({
  __name: "MatrixTab",
  setup(e) {
    const a = ke(ia), t = ie(() => {
      const p = [];
      for (const w of At) {
        const x = p[p.length - 1];
        x && x.name === w.group ? x.span++ : p.push({ name: w.group, span: 1 });
      }
      return p;
    }), l = ie(() => {
      const p = a.values[_.engine], w = as(p);
      return [0, 1, 2, 3].map((x) => {
        var T;
        return ((T = w.find((N) => N.k === a.values[Mt(p, x)])) == null ? void 0 : T.name) ?? "—";
      });
    }), n = ie(() => ns(a.values).targets), i = (p, w) => Math.round(a.values[Sa(p, w)] * 100), s = (p, w, x) => a.set(Sa(p, w), Math.round(Math.max(-1, Math.min(1, x)) * 100) / 100), u = /* @__PURE__ */ Ae("");
    function r(p, w, x) {
      if (p.button !== 0 || f.value) return;
      if (p.altKey) {
        s(w, x, 0);
        return;
      }
      const T = a.values[Sa(w, x)];
      u.value = `${w}:${x}`, a.beginGesture(), ls(p, (N) => s(w, x, T + 2 * N), () => {
        u.value = "", a.endGesture();
      });
    }
    function c(p, w, x) {
      const T = a.values[Sa(w, x)], N = p.shiftKey ? 0.01 : 0.05;
      if (p.key === "ArrowUp" || p.key === "ArrowRight") s(w, x, T + N);
      else if (p.key === "ArrowDown" || p.key === "ArrowLeft") s(w, x, T - N);
      else if (p.key === "Delete" || p.key === "Backspace") s(w, x, 0);
      else if (p.key === "Enter") h(w, x);
      else return;
      p.preventDefault();
    }
    const f = /* @__PURE__ */ Ae(""), m = /* @__PURE__ */ Ae("");
    async function h(p, w) {
      var T;
      f.value = `${p}:${w}`, m.value = String(i(p, w)), await Wl();
      const x = (T = M.value) == null ? void 0 : T.querySelector("input.cedit");
      x == null || x.focus(), x == null || x.select();
    }
    function S(p, w) {
      if (f.value !== `${p}:${w}`) return;
      f.value = "";
      const x = Number.parseFloat(m.value.replace(",", "."));
      Number.isFinite(x) && s(p, w, x / 100);
    }
    const M = /* @__PURE__ */ Ae();
    return (p, w) => (L(), I(q, null, [
      A("div", {
        ref_key: "root",
        ref: M,
        class: "mxwrap"
      }, [
        A("table", Uo, [
          A("thead", null, [
            A("tr", null, [
              w[3] || (w[3] = A("th", null, null, -1)),
              (L(!0), I(q, null, pe(t.value, (x) => (L(), I("th", {
                key: x.name,
                class: "grp",
                colspan: x.span
              }, Y(x.name), 9, zo))), 128))
            ]),
            A("tr", null, [
              w[4] || (w[4] = A("th", null, null, -1)),
              (L(!0), I(q, null, pe(g(At), (x) => (L(), I("th", {
                key: x.name
              }, Y(x.name), 1))), 128))
            ])
          ]),
          A("tbody", null, [
            (L(!0), I(q, null, pe(g(Hr), (x, T) => (L(), I("tr", {
              key: x.name,
              class: fa({ off: n.value.has(T) }),
              title: n.value.get(T)
            }, [
              A("th", null, [
                Gi(Y(x.name), 1),
                "unit" in x ? (L(), I("span", Jo, Y(x.unit), 1)) : "slot" in x ? (L(), I("span", Yo, Y(l.value[x.slot]), 1)) : Da("", !0)
              ]),
              (L(!0), I(q, null, pe(g(At), (N, D) => (L(), I("td", {
                key: N.name
              }, [
                A("div", {
                  class: fa(["cell", [i(T, D) === 0 ? "zero" : "on", { dragging: u.value === `${T}:${D}` }]]),
                  title: `${N.name} → ${x.name}`,
                  tabindex: "0",
                  role: "slider",
                  "aria-label": `${N.name} to ${x.name}`,
                  "aria-valuemin": "-100",
                  "aria-valuemax": "100",
                  "aria-valuenow": i(T, D),
                  onPointerdown: (G) => r(G, T, D),
                  onDblclick: (G) => h(T, D),
                  onKeydown: (G) => c(G, T, D)
                }, [
                  f.value === `${T}:${D}` ? bi((L(), I("input", {
                    key: 0,
                    "onUpdate:modelValue": w[0] || (w[0] = (G) => m.value = G),
                    class: "cedit",
                    "aria-label": `${N.name} to ${x.name} amount`,
                    onKeydown: [
                      It(et((G) => S(T, D), ["prevent", "stop"]), ["enter"]),
                      w[1] || (w[1] = It(et((G) => f.value = "", ["prevent", "stop"]), ["escape"]))
                    ],
                    onBlur: (G) => S(T, D),
                    onPointerdown: w[2] || (w[2] = et(() => {
                    }, ["stop"]))
                  }, null, 40, Qo)), [
                    [Xi, m.value]
                  ]) : (L(), I(q, { key: 1 }, [
                    A("span", {
                      class: fa(["f", i(T, D) >= 0 ? "p" : "n"]),
                      style: Wt({ width: `${Math.abs(i(T, D)) / 2}%` })
                    }, null, 6),
                    A("span", Zo, Y(i(T, D) > 0 ? "+" : "") + Y(i(T, D)), 1)
                  ], 64))
                ], 42, Xo)
              ]))), 128))
            ], 10, qo))), 128))
          ])
        ])
      ], 512),
      A("div", ef, [
        K(ae, {
          id: g(_).modTime,
          name: "Time",
          display: g(Pt)
        }, null, 8, ["id", "display"]),
        K(ae, {
          id: g(_).modAmount,
          name: "Amount",
          display: g(Ge)
        }, null, 8, ["id", "display"])
      ])
    ], 64));
  }
}), tf = { class: "seg" }, lf = ["aria-pressed", "onClick"], _t = /* @__PURE__ */ Va({
  __name: "Seg",
  props: {
    id: {},
    options: {}
  },
  setup(e) {
    const a = ke(ia);
    return (t, l) => (L(), I("span", tf, [
      (L(!0), I(q, null, pe(e.options, ([n, i]) => (L(), I("button", {
        key: n,
        "aria-pressed": g(a).values[e.id] === n,
        onClick: (s) => g(a).set(e.id, n)
      }, Y(i), 9, lf))), 128))
    ]));
  }
}), nf = { class: "field" }, sf = { class: "lbl" }, uf = { class: "stepper" }, rf = ["disabled", "aria-label"], of = ["disabled", "aria-label"], In = /* @__PURE__ */ Va({
  __name: "Stepper",
  props: {
    id: {},
    label: {},
    disabled: { type: Boolean }
  },
  setup(e) {
    const a = ke(ia);
    return (t, l) => (L(), I("div", nf, [
      A("span", sf, Y(e.label), 1),
      A("span", uf, [
        A("button", {
          disabled: e.disabled,
          "aria-label": `Decrease ${e.label}`,
          onClick: l[0] || (l[0] = (n) => g(a).set(e.id, g(a).values[e.id] - 1))
        }, "−", 8, rf),
        A("span", null, Y(e.disabled ? 1 : g(a).values[e.id]), 1),
        A("button", {
          disabled: e.disabled,
          "aria-label": `Increase ${e.label}`,
          onClick: l[1] || (l[1] = (n) => g(a).set(e.id, g(a).values[e.id] + 1))
        }, "+", 8, of)
      ])
    ]));
  }
}), Bn = { amp: 0, env2: 1, env3: 2, lfo1: 3, lfo2: 4, vel: 5, key: 6, rand: 7, bend: 8, press: 9, slide: 10, modw: 11 }, Nn = { pitch: 0, harmonics: 1, timbre: 2, morph: 3, level: 4, outAux: 5, accent: 6, colour: 7, decay: 8 };
function Ce(e, a, t = []) {
  const l = {};
  for (const [n, i] of Object.entries(a)) l[n] = i;
  l[String(Sa(Nn.accent, Bn.vel))] = 1;
  for (const [n, i, s] of t) l[String(Sa(Nn[n], Bn[i]))] = s;
  return { format: "plaits-browser", version: 1, name: e, values: l };
}
const bl = (e, a, t, l) => ({
  [Ga(0, re.attack)]: e,
  [Ga(0, re.decay)]: a,
  [Ga(0, re.sustain)]: t,
  [Ga(0, re.release)]: l
}), Pa = 2, St = [
  Ce("Init", {}),
  Ce(
    "Wood Block",
    { [_.engine]: 20, [_.harmonics]: 0.3, [_.timbre]: 0.7, [_.morph]: 0.35, [_.lpgMode]: Pa },
    [["harmonics", "key", 0.25], ["harmonics", "rand", 0.12], ["timbre", "vel", 0.35], ["timbre", "slide", 0.4], ["morph", "press", 0.45]]
  ),
  Ce(
    "Kick",
    { [_.engine]: 21, [_.harmonics]: 0.35, [_.timbre]: 0.4, [_.morph]: 0.45, [_.lpgMode]: Pa, [_.coarse]: -12 },
    [["harmonics", "vel", 0.3]]
  ),
  Ce(
    "Snare",
    { [_.engine]: 22, [_.harmonics]: 0.55, [_.timbre]: 0.5, [_.morph]: 0.4, [_.lpgMode]: Pa },
    [["harmonics", "slide", 0.45], ["timbre", "rand", 0.2]]
  ),
  Ce(
    "Hat",
    { [_.engine]: 23, [_.harmonics]: 0.7, [_.timbre]: 0.65, [_.morph]: 0.2, [_.lpgMode]: Pa, [_.coarse]: 24 },
    [["morph", "press", 0.6], ["morph", "vel", 0.15], ["timbre", "lfo1", 0.12]]
  ),
  Ce(
    "Pluck",
    { [_.engine]: 19, [_.harmonics]: 0.6, [_.timbre]: 0.55, [_.morph]: 0.5, [_.lpgMode]: Pa },
    [["harmonics", "slide", 0.6]]
  ),
  Ce(
    "FM Blip",
    {
      [_.engine]: 10,
      [_.harmonics]: 0.62,
      [_.timbre]: 0.4,
      [_.morph]: 0.3,
      [_.lpgColour]: 0.3,
      [_.lpgDecay]: 0.25,
      ...bl(2, 150, 0, 100)
    },
    [["timbre", "env2", 0.7], ["timbre", "vel", 0.25], ["pitch", "env2", 0.5], ["harmonics", "rand", 0.3]]
  ),
  Ce(
    "Rain",
    { [_.engine]: 18, [_.harmonics]: 0.5, [_.timbre]: 0.35, [_.morph]: 0.7, [_.lpgColour]: 0.7 },
    [["timbre", "press", 0.7], ["morph", "lfo2", 0.2]]
  ),
  Ce(
    "String Pad",
    {
      [_.engine]: 6,
      [_.harmonics]: 0.2,
      [_.timbre]: 0.5,
      [_.morph]: 0.4,
      ...bl(400, 800, 0.8, 1200),
      [Zi(0, me.rate)]: 0.3
    },
    [["morph", "lfo1", 0.2], ["timbre", "press", 0.4]]
  ),
  Ce(
    "Talker",
    { [_.engine]: 15, [_.harmonics]: 0.75, ...bl(2, 400, 0, 150) },
    [["morph", "rand", 1], ["timbre", "slide", 0.4]]
  ),
  Ce(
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
  Ce("DX Bell", { [_.engine]: 2, [_.harmonics]: 0.2, [_.timbre]: 0.5, [_.morph]: 0.5, [_.lpgMode]: Pa })
], ff = { class: "device" }, df = { class: "titlebar" }, cf = { class: "lbl" }, mf = {
  key: 0,
  selected: ""
}, Vf = ["value", "selected"], pf = {
  class: "voicedots",
  "aria-hidden": "true"
}, gf = ["disabled", "title"], hf = ["disabled", "title"], xf = { class: "editor" }, bf = { class: "sec" }, vf = { class: "banks" }, yf = { class: "bl" }, _f = ["aria-pressed", "title", "onClick"], Sf = ["title"], wf = { class: "row spread" }, Cf = { class: "row spread" }, Af = { class: "sec" }, Mf = { class: "field" }, Pf = { class: "field" }, kf = { class: "row" }, Ef = { class: "field" }, Tf = { class: "row" }, Ff = { class: "row" }, Df = { class: "field" }, Of = ["value"], Lf = { class: "sec" }, Rf = {
  class: "tabs",
  role: "tablist"
}, $f = ["aria-selected", "onClick"], If = { class: "tabbody" }, Bf = {
  key: 1,
  class: "modgrid"
}, Nf = /* @__PURE__ */ Va({
  __name: "PlaitsEditor",
  setup(e) {
    const a = ke(ia), t = ie(() => a.values[_.engine]), l = ie(() => Fl[t.value]), n = ie(() => a.values[_.voiceMode] === 0), i = ie(() => n.value ? a.values[_.voices] : 1), s = ie(() => `${n.value ? `${a.values[_.voices]}-voice poly` : a.values[_.voiceMode] === 1 ? "Mono" : "Legato"} · ${l.value.short}`), u = ie(() => ns(a.values)), r = (M) => u.value.params.has(M), c = (M) => u.value.params.get(M), f = ie(() => St.some((M) => M.name === a.presetName.value)), m = [["matrix", "Matrix"], ["mod", "Mod Sources"], ["int", "Internals"]];
    function h(M) {
      if (!(M.metaKey || M.ctrlKey) || M.altKey) return;
      const p = M.key.toLowerCase(), w = p === "z" ? M.shiftKey ? "redo" : "undo" : p === "y" && M.ctrlKey && !M.metaKey ? "redo" : null;
      if (!w) return;
      const x = M.target;
      x && (x.tagName === "INPUT" || x.tagName === "TEXTAREA" || x.isContentEditable) || (M.preventDefault(), a.requestHistory(w));
    }
    function S(M) {
      const p = St[Number(M.target.value)];
      p && a.applyPreset(p);
    }
    return (M, p) => (L(), I("div", {
      class: "scroller",
      onKeydown: h
    }, [
      A("div", ff, [
        A("div", df, [
          p[4] || (p[4] = A("span", {
            class: "onoff",
            "aria-hidden": "true"
          }, null, -1)),
          p[5] || (p[5] = A("h1", null, "Plaits", -1)),
          A("span", cf, Y(s.value), 1),
          p[6] || (p[6] = A("span", { class: "sp" }, null, -1)),
          A("select", {
            "aria-label": "Patch",
            onChange: S
          }, [
            f.value ? Da("", !0) : (L(), I("option", mf, Y(g(a).presetName.value), 1)),
            (L(!0), I(q, null, pe(g(St), (w, x) => (L(), I("option", {
              key: w.name,
              value: x,
              selected: w.name === g(a).presetName.value
            }, Y(w.name), 9, Vf))), 128))
          ], 32),
          A("span", pf, [
            (L(!0), I(q, null, pe(i.value, (w) => (L(), I("i", {
              key: w,
              class: fa({ on: w <= g(a).activity.value })
            }, null, 2))), 128))
          ]),
          p[7] || (p[7] = A("span", { class: "lbl" }, "MIDI", -1)),
          K(_t, {
            id: g(_).midiMode,
            options: [[0, "MPE"], [1, "Standard"]]
          }, null, 8, ["id"]),
          g(a).history.value ? (L(), I(q, { key: 0 }, [
            A("button", {
              class: "pill",
              disabled: !g(a).history.value.canUndo,
              "aria-label": "Undo",
              title: g(a).history.value.undoLabel ? `Undo ${g(a).history.value.undoLabel}` : "Undo",
              onClick: p[0] || (p[0] = (w) => g(a).requestHistory("undo"))
            }, "↶", 8, gf),
            A("button", {
              class: "pill",
              disabled: !g(a).history.value.canRedo,
              "aria-label": "Redo",
              title: g(a).history.value.redoLabel ? `Redo ${g(a).history.value.redoLabel}` : "Redo",
              onClick: p[1] || (p[1] = (w) => g(a).requestHistory("redo"))
            }, "↷", 8, hf)
          ], 64)) : Da("", !0),
          A("button", {
            class: "pill",
            onClick: p[2] || (p[2] = (w) => g(a).applyPreset(g(St)[0]))
          }, "Init")
        ]),
        A("div", xf, [
          A("section", bf, [
            A("h2", null, [
              p[8] || (p[8] = A("span", null, "Engine", -1)),
              A("span", null, Y(t.value) + " / 23", 1)
            ]),
            A("div", vf, [
              (L(!0), I(q, null, pe(g(Ho), (w) => (L(), I("div", {
                key: w.label,
                class: "bank"
              }, [
                A("span", yf, Y(w.label), 1),
                (L(!0), I(q, null, pe(w.engines, (x) => (L(), I("button", {
                  key: x,
                  class: "eb",
                  "aria-pressed": x === t.value,
                  title: `${x} · ${g(Fl)[x].short}`,
                  onClick: (T) => g(a).set(g(_).engine, x)
                }, Y(x), 9, _f))), 128))
              ]))), 128))
            ]),
            A("div", {
              class: "engname",
              title: l.value.description
            }, [
              A("b", null, Y(l.value.short), 1)
            ], 8, Sf),
            A("div", wf, [
              K(ae, {
                id: g(_).harmonics,
                name: "Harmonics",
                sub: l.value.harmonics,
                size: "big",
                display: g(Ge),
                target: 1
              }, null, 8, ["id", "sub", "display"]),
              K(ae, {
                id: g(_).timbre,
                name: "Timbre",
                sub: l.value.timbre,
                size: "big",
                display: g(Ge),
                target: 2
              }, null, 8, ["id", "sub", "display"]),
              K(ae, {
                id: g(_).morph,
                name: "Morph",
                sub: l.value.morph,
                size: "big",
                display: g(Ge),
                target: 3
              }, null, 8, ["id", "sub", "display"])
            ]),
            A("div", Cf, [
              K(ae, {
                id: g(_).coarse,
                name: "Coarse",
                display: g(Gr),
                target: 0,
                "ring-scale": 0.5
              }, null, 8, ["id", "display"]),
              K(ae, {
                id: g(_).fine,
                name: "Fine",
                display: g(Ur)
              }, null, 8, ["id", "display"]),
              K(ae, {
                id: g(_).outAux,
                name: "Out ⇄ Aux",
                display: g(Yr),
                target: 5,
                "ring-scale": 0.5
              }, null, 8, ["id", "display"]),
              K(ae, {
                id: g(_).level,
                name: "Level",
                display: g(zr),
                target: 4
              }, null, 8, ["id", "display"])
            ])
          ]),
          A("section", Af, [
            p[13] || (p[13] = A("h2", null, "Voice", -1)),
            A("div", Mf, [
              p[9] || (p[9] = A("span", { class: "lbl" }, "Note behaviour", -1)),
              K(_t, {
                id: g(_).noteMode,
                options: [[0, "Strike"], [1, "Drone"]]
              }, null, 8, ["id"])
            ]),
            A("div", Pf, [
              p[10] || (p[10] = A("span", { class: "lbl" }, "Low-pass gate", -1)),
              K(_t, {
                id: g(_).lpgMode,
                options: [[0, "Vactrol"], [1, "Clean VCA"], [2, "Off"]]
              }, null, 8, ["id"])
            ]),
            A("div", kf, [
              K(ae, {
                id: g(_).lpgColour,
                name: "Colour",
                sub: "VCF → VCA",
                display: g(Ge),
                target: 7,
                disabled: r(g(_).lpgColour),
                "disabled-title": c(g(_).lpgColour)
              }, null, 8, ["id", "display", "disabled", "disabled-title"]),
              K(ae, {
                id: g(_).lpgDecay,
                name: "Decay",
                sub: "LPG tail",
                display: g(Ge),
                target: 8,
                disabled: r(g(_).lpgDecay),
                "disabled-title": c(g(_).lpgDecay)
              }, null, 8, ["id", "display", "disabled", "disabled-title"]),
              K(ae, {
                id: g(_).accent,
                name: "Accent",
                sub: "base",
                display: g(Ge),
                target: 6,
                disabled: r(g(_).accent),
                "disabled-title": c(g(_).accent)
              }, null, 8, ["id", "display", "disabled", "disabled-title"])
            ]),
            A("div", Ef, [
              p[11] || (p[11] = A("span", { class: "lbl" }, "Voicing", -1)),
              K(_t, {
                id: g(_).voiceMode,
                options: [[0, "Poly"], [1, "Mono"], [2, "Legato"]]
              }, null, 8, ["id"])
            ]),
            A("div", Tf, [
              K(In, {
                id: g(_).voices,
                label: "Voices",
                disabled: !n.value
              }, null, 8, ["id", "disabled"]),
              K(ae, {
                id: g(_).glide,
                name: "Glide",
                curve: "pow",
                display: g(at),
                disabled: r(g(_).glide),
                "disabled-title": c(g(_).glide)
              }, null, 8, ["id", "display", "disabled", "disabled-title"])
            ]),
            A("div", Ff, [
              K(In, {
                id: g(_).bendRange,
                label: "Bend range"
              }, null, 8, ["id"]),
              A("div", Df, [
                p[12] || (p[12] = A("span", { class: "lbl" }, "Tempo", -1)),
                A("input", {
                  class: "num",
                  type: "number",
                  min: "20",
                  max: "300",
                  step: "1",
                  value: g(a).values[g(_).tempo],
                  "aria-label": "Tempo",
                  onChange: p[3] || (p[3] = (w) => g(a).set(g(_).tempo, Number(w.target.value)))
                }, null, 40, Of)
              ])
            ])
          ]),
          A("section", Lf, [
            A("div", Rf, [
              (L(), I(q, null, pe(m, ([w, x]) => A("button", {
                key: w,
                role: "tab",
                "aria-selected": g(a).tab.value === w,
                onClick: (T) => g(a).tab.value = w
              }, Y(x), 9, $f)), 64))
            ]),
            A("div", If, [
              g(a).tab.value === "matrix" ? (L(), ut(af, { key: 0 })) : g(a).tab.value === "mod" ? (L(), I("div", Bf, [
                (L(), I(q, null, pe(["Amp", "Env 2", "Env 3"], (w, x) => K(vo, {
                  key: w,
                  index: x,
                  name: w
                }, null, 8, ["index", "name"])), 64)),
                (L(), I(q, null, pe([0, 1], (w) => K(No, {
                  key: w,
                  index: w
                }, null, 8, ["index"])), 64))
              ])) : (L(), ut(ko, { key: 2 }))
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
    el(this, "store", Zr({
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
    t.textContent = $r;
    const l = document.createElement("div");
    this.shadowRoot.replaceChildren(t, l);
    const n = this.store;
    this.app = Or({ render: () => nr(Nf) }), this.app.provide(ia, n), this.app.mount(l);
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
function jf() {
  const e = customElements.get("plaits-editor");
  return e || (customElements.define("plaits-editor", Hn), Hn);
}
export {
  Hn as PlaitsEditorElement,
  jf as registerPlaitsEditor
};
