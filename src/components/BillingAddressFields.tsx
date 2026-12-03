import type { BillingAddress } from '../api'

/** EU member states accepted as billing countries (mirrors backend `EU_COUNTRIES`). */
export const EU_COUNTRY_NAMES: Record<string, string> = {
  DE: 'Deutschland',
  AT: 'Österreich',
  BE: 'Belgien',
  BG: 'Bulgarien',
  DK: 'Dänemark',
  EE: 'Estland',
  FI: 'Finnland',
  FR: 'Frankreich',
  GR: 'Griechenland',
  IE: 'Irland',
  IT: 'Italien',
  HR: 'Kroatien',
  LV: 'Lettland',
  LT: 'Litauen',
  LU: 'Luxemburg',
  MT: 'Malta',
  NL: 'Niederlande',
  PL: 'Polen',
  PT: 'Portugal',
  RO: 'Rumänien',
  SE: 'Schweden',
  SK: 'Slowakei',
  SI: 'Slowenien',
  ES: 'Spanien',
  CZ: 'Tschechien',
  HU: 'Ungarn',
  CY: 'Zypern',
}

/** Minimal client-side completeness check; the server validates authoritatively. */
export function isBillingAddressComplete(a: BillingAddress): boolean {
  return Boolean(
    (a.company.trim() || a.name.trim()) && a.street.trim() && a.postalCode.trim() && a.city.trim() && a.countryCode,
  )
}

interface Props {
  value: BillingAddress
  onChange: (next: BillingAddress) => void
  countries?: Record<string, string>
  disabled?: boolean
  idPrefix?: string
}

export function BillingAddressFields({ value, onChange, countries, disabled, idPrefix = 'bill' }: Props) {
  const set = (key: keyof BillingAddress) => (e: Event) =>
    onChange({ ...value, [key]: (e.target as HTMLInputElement | HTMLSelectElement).value })

  const countryNames = countries && Object.keys(countries).length ? countries : EU_COUNTRY_NAMES
  const countryOptions = Object.entries(countryNames).sort(([a, na], [b, nb]) =>
    a === 'DE' ? -1 : b === 'DE' ? 1 : na.localeCompare(nb, 'de'),
  )
  const isForeignEu = value.countryCode && value.countryCode !== 'DE'
  const id = (k: string) => `${idPrefix}-${k}`

  return (
    <fieldset class="acc-billing" disabled={disabled}>
      <legend>Rechnungsadresse</legend>
      <div class="acc-billing-grid">
        <div class="acc-field span-2">
          <label for={id('company')}>
            Firma <span class="acc-optional">(optional)</span>
          </label>
          <input
            id={id('company')}
            value={value.company}
            onInput={set('company')}
            autocomplete="organization"
            maxLength={200}
          />
        </div>
        <div class="acc-field span-2">
          <label for={id('name')}>Vor- und Nachname{value.company.trim() ? <span class="acc-optional"> (optional)</span> : null}</label>
          <input
            id={id('name')}
            value={value.name}
            onInput={set('name')}
            autocomplete="name"
            required={!value.company.trim()}
            maxLength={200}
          />
        </div>
        <div class="acc-field span-2">
          <label for={id('street')}>Straße und Hausnummer</label>
          <input
            id={id('street')}
            value={value.street}
            onInput={set('street')}
            autocomplete="address-line1"
            required
            maxLength={200}
          />
        </div>
        <div class="acc-field span-2">
          <label for={id('line2')}>
            Adresszusatz <span class="acc-optional">(optional)</span>
          </label>
          <input
            id={id('line2')}
            value={value.addressLine2}
            onInput={set('addressLine2')}
            autocomplete="address-line2"
            maxLength={200}
          />
        </div>
        <div class="acc-field">
          <label for={id('zip')}>PLZ</label>
          <input
            id={id('zip')}
            value={value.postalCode}
            onInput={set('postalCode')}
            autocomplete="postal-code"
            inputMode={value.countryCode === 'DE' ? 'numeric' : 'text'}
            required
            maxLength={20}
          />
        </div>
        <div class="acc-field">
          <label for={id('city')}>Ort</label>
          <input
            id={id('city')}
            value={value.city}
            onInput={set('city')}
            autocomplete="address-level2"
            required
            maxLength={100}
          />
        </div>
        <div class="acc-field span-2">
          <label for={id('country')}>Land</label>
          <select id={id('country')} value={value.countryCode} onChange={set('countryCode')} autocomplete="country">
            {countryOptions.map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div class="acc-field">
          <label for={id('vat')}>
            USt-IdNr. <span class="acc-optional">(optional)</span>
          </label>
          <input
            id={id('vat')}
            value={value.vatId}
            onInput={(e) => onChange({ ...value, vatId: (e.target as HTMLInputElement).value.toUpperCase() })}
            placeholder={value.countryCode === 'GR' ? 'EL123456789' : `${value.countryCode || 'DE'}…`}
            autocomplete="off"
            maxLength={20}
          />
        </div>
        <div class="acc-field">
          <label for={id('ref')}>
            Leitweg-ID / Referenz <span class="acc-optional">(optional)</span>
          </label>
          <input
            id={id('ref')}
            value={value.buyerReference}
            onInput={set('buyerReference')}
            autocomplete="off"
            maxLength={100}
          />
        </div>
      </div>
      {isForeignEu && value.vatId.trim() ? (
        <p class="hint">
          Unternehmen aus dem EU-Ausland mit gültiger USt-IdNr. (Prüfung über VIES) erhalten eine
          Netto-Rechnung im Reverse-Charge-Verfahren.
        </p>
      ) : (
        <p class="hint">
          Nach jeder Zahlung steht dir eine E-Rechnung (ZUGFeRD-PDF und XRechnung-XML) in deinem Konto
          zum Download bereit.
        </p>
      )}
    </fieldset>
  )
}

export default BillingAddressFields
