import { Directive, TemplateRef, inject } from '@angular/core';

@Directive({
  selector: 'ng-template[scAlertDialogPortal]',
})
export class ScAlertDialogPortal {
  readonly ɵtemplateRef = inject(TemplateRef);
}
