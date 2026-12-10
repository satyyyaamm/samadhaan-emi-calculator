/**
 * A form attribute that matches no form id.
 * When present, the control is not owned by an ancestor form, so a host page
 * cannot submit the loan figures.
 */
export function isolatedFormId(instanceId: string): string {
  return `${instanceId}-unowned`
}
