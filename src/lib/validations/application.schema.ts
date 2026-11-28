import { z } from "zod";

export const primarySchema = z.object({
  candidate_name: z.string().trim().min(1, "Candidate name is required"),

  rrbSpNumber: z.string().trim().min(1, "ID number is required"),

  cust_email: z.string().trim().email("Enter a valid customer email"),

  second_email: z.union([
    z.literal(""),
    z.string().email("Enter a valid secondary email"),
  ]),

  branch_code: z.string().min(1, "Please select a branch"),

  branch_address: z.string(),

  branch_id: z
  .number()
  .int()
  .positive("Please select a valid bank branch"),

  cif_no: z.string().trim(),

  mobile_no: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),

  place: z.string().trim().min(1, "Place is required"),

  step_1_date: z.string().min(1, "Date is required"),

  corp_agent_name: z.string().trim().min(1, "Corporate Agent name is required"),

  contact_person_emailid: z
    .string()
    .trim()
    .email("Enter a valid contact person email"),
});

export type PrimaryFormData = z.infer<typeof primarySchema>;

const isValidDate = (value: string) => {
  const date = new Date(`${value}T00:00:00`);

  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

const getAge = (dob: string) => {
  const birth = new Date(`${dob}T00:00:00`);
  const today = new Date();

  let age = today.getFullYear() - birth.getFullYear();

  const hasHadBirthday =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() &&
      today.getDate() >= birth.getDate());

  if (!hasHadBirthday) age--;

  return age;
};

const requiredText = (label: string) =>
  z.string().trim().min(1, `${label} is required`);

const addressFields = {
  comm_house_no: requiredText("House / Flat No"),
  comm_street: requiredText("Street"),
  comm_city: requiredText("City"),
  comm_state: requiredText("State"),
  comm_district: requiredText("District"),
  comm_pincode: z.string().regex(/^\d{6}$/, "Enter valid 6-digit pincode"),
  comm_contact_no: requiredText("Contact number"),
  comm_mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter valid mobile number"),
  comm_email: z.string().trim().email("Enter valid email"),
};

const permanentAddressFields = {
  perm_house_no: z.string(),
  perm_street: z.string(),
  perm_city: z.string(),
  perm_state: z.string(),
  perm_district: z.string(),
  perm_pincode: z.string(),
  perm_contact_no: z.string(),
  perm_mobile: z.string(),
  perm_email: z.string(),
};

const isValidDateOfBirth = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

export const detailsSchema = z
  .object({
    // 1–10: Personal information
    // title: z.enum(["Mr", "Mrs", "Ms", "Dr"]),
    first_name: requiredText("First name"),
    middle_name: requiredText("Father's / Husband's name"),
    last_name: requiredText("Last name"),

    dob: z
      .string()
      .min(1, "Date of birth is required")
      .refine(isValidDateOfBirth, "Select a valid date of birth")
      .refine((value) => {
        if (!isValidDateOfBirth(value)) return false;

        const [year, month, day] = value.split("-").map(Number);

        const today = new Date();

        let age = today.getFullYear() - year;

        const birthdayNotReached =
          today.getMonth() + 1 < month ||
          (today.getMonth() + 1 === month && today.getDate() < day);

        if (birthdayNotReached) age--;

        return age >= 18 && age <= 80;
      }, "Age must be between 18 and 80 years"),

    birth_place: requiredText("Place of birth"),
    pan: z
      .string()
      .trim()
      .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "Enter a valid PAN number"),

    // gender: z.enum(["male", "female"]),
    // caste_category: z.enum(["gen", "sc", "st", "obc"]),
    nationality: requiredText("Nationality"),

    // 11–17: Educational and professional details
    // education: z.enum(["12_pass", "grad", "post_grad"]),
    roll_no: requiredText("Roll number"),
    board: requiredText("Board / University"),
    month_of_passing: requiredText("Month of passing"),
    year_of_passing: z.string().regex(/^\d{4}$/, "Enter a valid passing year"),
    profession: requiredText("Primary profession"),
    other_qualification: requiredText("Other qualification"),

    // Communication address
    ...addressFields,

    // Permanent address
    same_as_communication: z.boolean(),
    ...permanentAddressFields,

    // 21–24: Examination preferences
    // composite_or_general: z.enum(["composite", "general"]),
    // area_of_operations: z.enum(["rural", "urban"]),
    exam_center_location: requiredText("Preferred exam center"),
    exam_language: requiredText("Preferred exam language"),
    title: z.enum(["Mr", "Mrs", "Ms", "Dr"]).or(z.literal("")),
    gender: z.enum(["male", "female"]).or(z.literal("")),
    caste_category: z.enum(["gen", "sc", "st", "obc"]).or(z.literal("")),
    education: z.enum(["12_pass", "grad", "post_grad"]).or(z.literal("")),
    composite_or_general: z.enum(["composite", "general"]).or(z.literal("")),
    area_of_operations: z.enum(["rural", "urban"]).or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.same_as_communication) return;

    const requiredFields: (keyof typeof permanentAddressFields)[] = [
      "perm_house_no",
      "perm_street",
      "perm_city",
      "perm_state",
      "perm_district",
      "perm_pincode",
      "perm_contact_no",
      "perm_mobile",
      "perm_email",
    ];

    requiredFields.forEach((field) => {
      if (!data[field].trim()) {
        ctx.addIssue({
          code: "custom",
          path: [field],
          message: "This field is required",
        });
      }
    });

    if (data.perm_pincode.trim() && !/^\d{6}$/.test(data.perm_pincode)) {
      ctx.addIssue({
        code: "custom",
        path: ["perm_pincode"],
        message: "Enter valid 6-digit pincode",
      });
    }

    if (data.perm_mobile.trim() && !/^[6-9]\d{9}$/.test(data.perm_mobile)) {
      ctx.addIssue({
        code: "custom",
        path: ["perm_mobile"],
        message: "Enter valid mobile number",
      });
    }

    if (
      data.perm_email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.perm_email)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["perm_email"],
        message: "Enter valid email",
      });
    }
    const requiredEnumFields = [
      "title",
      "gender",
      "caste_category",
      "education",
      "composite_or_general",
      "area_of_operations",
    ] as const;

    requiredEnumFields.forEach((field) => {
      if (!data[field]) {
        ctx.addIssue({
          code: "custom",
          path: [field],
          message: "This field is required",
        });
      }
    });
  });

export type DetailsFormData = z.infer<typeof detailsSchema>;
