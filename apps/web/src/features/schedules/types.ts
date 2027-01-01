export interface Schedule {
  _id: string;
  organizationId: string;
  doctorId: string;
  startAt: string;
  endAt: string;
  isBooked: boolean;
}
export interface SlotInput {
  doctorId: string;
  startAt: string;
  endAt: string;
}
