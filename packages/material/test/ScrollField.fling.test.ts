// A scroll field's fling, as Compose Material 3's ScrollField flings: a
// VerticalPager with ScrollFieldDefaults.flingBehavior, here without the
// one-value limit, since the guidelines ask that values be quick to scroll to
// (https://m3.material.io/components/scroll-fields/guidelines#sizing). Checks
// the release velocity (VelocityTracker1D, Lsq2), the spline decay's reach,
// the snap's choice of value (calculateFinalSnappingBound) and that the
// movement settles on a value. Pitch 52dp in a 120dp
// field: https://m3.material.io/components/scroll-fields/specs.
import { assert, describe, it } from "@effect/vitest"
import {
  decayDistance,
  MAX_FLING_VELOCITY,
  NO_DRAG,
  planFling,
  SNAP_SPRING,
  snapOffset,
  springAt,
  velocityOf
} from "../src/components/ScrollField/internal/fling.ts"

const pitch = 52
const layout = { pitch, viewport: 120, count: 300 }
const home = 150 * pitch

/** Positions every 4ms over the whole fling. */
const path = (plan: ReturnType<typeof planFling>) =>
  Array.from({ length: Math.ceil(plan.duration / 0.004) + 2 }, (_, i) => plan.at(i * 0.004))

describe("ScrollField fling", () => {
  it("takes the release velocity from the last 100ms of steady movement, up to 8000dp/s", () => {
    const steady = Array.from({ length: 10 }, (_, i) => ({ time: i * 8, position: i * 12 }))
    assert.closeTo(velocityOf(steady), 1500, 1e-6)
    // Held still for more than 40ms before the release: no fling.
    assert.strictEqual(velocityOf([...steady, { time: 72 + 41, position: 108 }]), 0)
    const fast = Array.from({ length: 10 }, (_, i) => ({ time: i * 8, position: i * 200 }))
    assert.strictEqual(velocityOf(fast), MAX_FLING_VELOCITY)
    assert.strictEqual(velocityOf(steady.slice(0, 1)), 0)
  })

  it("carries as far as Android's spline decay", () => {
    assert.strictEqual(decayDistance(0), 0)
    assert.closeTo(decayDistance(1000), 194.3, 0.1)
    assert.closeTo(decayDistance(MAX_FLING_VELOCITY), 7186.4, 0.1)
    assert.strictEqual(decayDistance(-1000), -decayDistance(1000))
  })

  it("snaps on Compose's StiffnessMediumLow spring, from the release velocity", () => {
    assert.deepStrictEqual(SNAP_SPRING, { stiffness: 400, dampingRatio: 1 })
    const start = springAt(SNAP_SPRING, 0, 52, 300, 0)
    assert.closeTo(start.value, 0, 1e-9)
    assert.closeTo(start.velocity, 300, 1e-9)
    assert.closeTo(springAt(SNAP_SPRING, 0, 52, 300, 2).value, 52, 1e-3)
  })

  it("a slow release goes to the nearest value, by how far the finger moved", () => {
    const back = planFling(layout, home + 0.3 * pitch, 0, { x: 0, y: -0.3 * pitch })
    assert.strictEqual(back.end, home)
    const on = planFling(layout, home + 0.7 * pitch, 0, { x: 0, y: -0.7 * pitch })
    assert.strictEqual(on.end, home + pitch)
    // Without a finger, as after a wheel: the nearer value.
    assert.strictEqual(snapOffset(layout, home + 20, 0, NO_DRAG), -20)
    assert.strictEqual(snapOffset(layout, home + 30, 0, NO_DRAG), 22)
  })

  it("a release at 400dp/s or more goes on to the next value in its direction", () => {
    assert.strictEqual(snapOffset(layout, home + 10, 400, { x: 0, y: -10 }), 42)
    assert.strictEqual(snapOffset(layout, home + 40, -400, { x: 0, y: 30 }), -40)
  })

  it("a fast fling crosses many values and comes to rest on one", () => {
    for (const velocity of [2000, 4000, MAX_FLING_VELOCITY, -3000]) {
      const top = home + Math.sign(velocity) * 20
      const plan = planFling(layout, top, velocity, { x: 0, y: -Math.sign(velocity) * 60 })
      const pages = (plan.end - home) / pitch
      assert.strictEqual(pages, Math.round(pages), `${velocity}: rests on a value`)
      assert.isAbove(Math.abs(pages), 10, `${velocity}: crosses many values`)
      assert.strictEqual(Math.sign(pages), Math.sign(velocity))
      assert.isBelow(Math.abs(pages), 140, `${velocity}: within a loop's reach`)
      const points = path(plan)
      assert.closeTo(points[0]!, top, 0.2)
      assert.strictEqual(points.at(-1), plan.end)
      // The snap carries the decay's last speed, so it may run on past the
      // value before it returns, but never as far as the next one.
      for (const point of points) {
        assert.isBelow((point - plan.end) * Math.sign(velocity), pitch, `${velocity}: never reaches the next value`)
      }
    }
  })

  it("stops on the last value of a list that ends", () => {
    const short = { pitch, viewport: 120, count: 12 }
    assert.strictEqual(planFling(short, 9 * pitch, 6000, { x: 0, y: -80 }).end, 11 * pitch)
    assert.strictEqual(planFling(short, 2 * pitch, -6000, { x: 0, y: 80 }).end, 0)
    for (const point of path(planFling(short, 9 * pitch, 6000, { x: 0, y: -80 }))) {
      assert.isAtMost(point, 11 * pitch)
    }
  })
})
