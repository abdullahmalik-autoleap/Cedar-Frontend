/* eslint-disable @typescript-eslint/no-explicit-any */
type StubFn = (...args: any[]) => Promise<any>;
/* eslint-enable @typescript-eslint/no-explicit-any */

const noop = async (): Promise<never> => {
  throw new Error("API endpoint stub: not implemented");
};

export const getVehicleEnginesByYearMakeModelTrim: StubFn = noop;
export const getVehicleTrimsByYearMakeModel: StubFn = noop;
