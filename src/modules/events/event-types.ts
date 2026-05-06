export type OperationEventType =
  | 'CUSTOMS_ENTRY_STATUS_CHANGED'
  | 'OPERATION_STATUS_CHANGED'
  | 'OPERATION_ASSIGNED'
  | 'NEW_NOTIFICATION'
  | 'SHIPMENT_STATUS_CHANGED';

export interface OperationEvent {
  type: OperationEventType;
  organizationId: string;
  resourceId: string;
  payload: Record<string, unknown>;
  timestamp: string;
}
