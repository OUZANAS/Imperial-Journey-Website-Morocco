# Imperial Route Optimizer

This design is scheduled for Phase 5. The existing Circuit animation follows a preset drawing.

With latitude `φ` and longitude `λ` in radians, use the Haversine formula:

```text
a = sin²((φ₂ − φ₁) / 2) + cos(φ₁) × cos(φ₂) × sin²((λ₂ − λ₁) / 2)
distance = 2 × 6371 × asin(sqrt(a))
```

Clamp `a` to the interval from 0 to 1 to account for rounding. The output is an approximate geographical distance in kilometers along Earth's surface. It cannot describe roads, traffic or journey time.

```text
validate the selected IDs, fixed start, coordinates and round-trip flag
preserve the supplied order of the other cities as the baseline
generate all permutations of the other cities
for each permutation:
    prepend the departure and append it again for a round trip with multiple cities
    sum consecutive legs and keep the shortest candidate
return route, legs, original distance, savings and number of candidates
```

For example, with fixed departure A and supplied order A–C–B, let the illustrative leg distances be A–C = 8 km, A–B = 3 km and B–C = 6 km. The original route is 14 km and A–B–C is 9 km. Two candidates are evaluated, saving 5 km or about 35.7%. If a return is requested, both totals become 17 km. Keep the earlier candidate for ties using a consistent floating-point tolerance.

Reject missing or duplicate IDs, a departure outside the selection, invalid coordinates and selections outside the four-city catalog. One city yields one order and zero legs, including with the return option. Savings percentage is zero when the baseline is zero.

For `n` selected cities, `k = n − 1` are permuted. Materializing all orders and scanning each route takes `Θ(n × k!)` time and `Θ(n × k!)` space for the planned implementation. Recursion contributes `O(n)` stack depth. Recheck these bounds once the code exists. At `n = 4`, only six candidates need evaluation.
