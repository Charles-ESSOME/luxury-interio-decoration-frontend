import { of } from 'rxjs';
import { SimpleChange } from '@angular/core';
import { PaymentChoiceComponent, cameroonLocalNumber } from './payment-choice.component';

describe('PaymentChoiceComponent', () => {
  const build = (methods: any[] = []) => {
    const component = new PaymentChoiceComponent({ getMethods: () => of(methods) } as any);
    component.amount = 6000;
    component.ngOnChanges({ amount: new SimpleChange(0, 6000, true) });
    return component;
  };

  it('reconnaît un numéro camerounais, avec ou sans indicatif', () => {
    expect(cameroonLocalNumber('+237 671 23 45 60')).toBe('671234560');
    expect(cameroonLocalNumber('671234560')).toBe('671234560');
    expect(cameroonLocalNumber('+33612345678')).toBe('');
  });

  it('demande un numéro valable avant de payer par Mobile Money', () => {
    const component = build();
    component.phone = '12';
    expect(component.submit()).toBeNull();
    expect(component.error).toBeTruthy();
    component.phone = '671234560';
    expect(component.submit()).toEqual({ method: 'mtn_cm', phone: '671234560' });
  });

  it('n\'exige pas de numéro pour la page SasPay', () => {
    const component = build();
    component.method = 'other';
    expect(component.submit()).toEqual({ method: 'other' });
  });

  it('retire un opérateur indisponible et annonce les frais connus', () => {
    const component = build([{ network: 'mtn_cm', available: false }, { network: 'orange_cm', available: true, fee: 287 }]);
    expect(component.options.map(o => o.id)).toEqual(['orange_cm', 'other']);
    expect(component.options[0].hint).toContain('287');
    expect(component.method).toBe('orange_cm');
  });
});
