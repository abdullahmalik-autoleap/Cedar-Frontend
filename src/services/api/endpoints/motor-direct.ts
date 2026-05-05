/* eslint-disable @typescript-eslint/no-explicit-any */
type StubFn = (...args: any[]) => Promise<any>;
/* eslint-enable @typescript-eslint/no-explicit-any */

const noop = async (): Promise<never> => {
  throw new Error("API endpoint stub: not implemented");
};

export const getMotorDirectSummaries: StubFn = noop;
export const getMotorDirectProcedureDetail: StubFn = noop;
export const getMotorDirectImageDetail: StubFn = noop;
