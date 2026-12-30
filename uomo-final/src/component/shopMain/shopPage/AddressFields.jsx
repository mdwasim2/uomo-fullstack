import Field from "@/component/common/Field";
import { DISTRICTS } from "@/lib/address";

/** Address inputs for react-hook-form, named under `name`, such as "billing". */
const AddressFields = ({ name, register, errors, emailHint, section }) => {
  const field = (key, autoComplete) => ({
    ...register(`${name}.${key}`),
    error: errors[name]?.[key]?.message,
    autoComplete: `${section} ${autoComplete}`,
  });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field
        label="First name"
        required
        {...field("firstName", "given-name")}
      />
      <Field label="Last name" {...field("lastName", "family-name")} />
      <Field label="Phone" type="tel" required {...field("phone", "tel")} />
      <Field
        label="Email"
        type="email"
        hint={emailHint}
        {...field("email", "email")}
      />
      <Field
        label="House, road and area"
        required
        className="sm:col-span-2"
        {...field("streetAddress", "address-line1")}
      />
      <Field
        label="Apartment, floor or landmark"
        className="sm:col-span-2"
        {...field("streetAddress2", "address-line2")}
      />
      <Field
        as="select"
        label="District"
        required
        {...field("province", "address-level1")}
      >
        <option value="">Choose a district</option>
        {DISTRICTS.map((district) => (
          <option key={district}>{district}</option>
        ))}
      </Field>
      <Field label="Town or upazila" {...field("city", "address-level2")} />
      <Field
        label="Postcode"
        inputMode="numeric"
        {...field("postcode", "postal-code")}
      />
      <Field label="Company" {...field("company", "organization")} />
    </div>
  );
};

export default AddressFields;
