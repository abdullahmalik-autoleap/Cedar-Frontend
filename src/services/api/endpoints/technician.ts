/* eslint-disable @typescript-eslint/no-explicit-any */
type StubFn = (...args: any[]) => Promise<any>;
/* eslint-enable @typescript-eslint/no-explicit-any */

const noop = async (): Promise<never> => {
  throw new Error("API endpoint stub: not implemented");
};

export const updateServiceWork: StubFn = noop;
export const getDotNumbers: StubFn = noop;
export const postDotNumber: StubFn = noop;
export const putDotNumber: StubFn = noop;
export const deleteDotNumber: StubFn = noop;
export const getAttendanceRecords: StubFn = noop;
export const postClockIn: StubFn = noop;
export const postClockOut: StubFn = noop;
