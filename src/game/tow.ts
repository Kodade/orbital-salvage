// Newtons and kilograms on one axis of the flight plane.
export function towAcceleration(force: number, tugMass: number, cargoMass: number) {
  if (tugMass <= 0 || cargoMass < 0) throw new RangeError('Invalid mass')
  return force / (tugMass + cargoMass)
}
