import type { CreateVehicleFormValues } from "./create-vehicle-schema";

export function getCreateVehicleDefaultValues(): CreateVehicleFormValues {
  return {
    searchLicensePlate: "",
    searchVin: "",
    selectedState: null,
    year: "",
    make: "",
    model: "",
    trim: "",
    engine: "",
    vin: "",
    licensePlateNo: "",
    registrationState: "",
    registrationStateCode: "",
    mileage: "",
    mileageUnit: "km",
    transmission: "",
    driveType: "",
    color: "",
    notes: "",
    unitNumber: "",
    tags: [],
    apiResponse: null,
    isMotorConnected: false,
    isCarfaxConnected: false,
    vehicleCheck: false,
  };
}
