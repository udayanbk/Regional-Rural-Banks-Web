"use client";
import type { DetailsFormData } from "@/lib/validations/application.schema";

import { createContext, useContext, useState, type ReactNode } from "react";

export type PrimaryFormData = {
  candidate_name: string;
  rrbSpNumber: string;
  cust_email: string;
  second_email: string;
  branch_id: number;
  branch_code: string;
  branch_address: string;
  cif_no: string;
  mobile_no: string;
  place: string;
  step_1_date: string;
  corp_agent_name: string;
  contact_person_emailid: string;
};

type ApplicationDraft = {
  primary: PrimaryFormData;
  details: DetailsFormData;
  documents: {
    candidatePhoto: File | null;
    candidateSignature: File | null;
    panCard: File | null;
    addressProof: File | null;
    educationProof: File | null;
    employeeIdCard: File | null;
    otherDocument: File | null;
  };
};

type ApplicationContextType = {
  draft: ApplicationDraft;
  completedStep: number;
  applicationId: number | null;
  applicationNumber: string | null;
  applicationStatus: string | null;
  setApplication: (application: {
    id: number;
    applicationNumber: string;
    applicationStatus: string;
  }) => void;
  updateStep: (step: keyof ApplicationDraft, data: object) => void;
  completeStep: (step: number) => void;
};

const getToday = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60000;
  return new Date(today.getTime() - offset).toISOString().slice(0, 10);
};

const initialDraft: ApplicationDraft = {
  primary: {
    candidate_name: "",
    rrbSpNumber: "",
    cust_email: "",
    second_email: "",
    branch_id: 0,
    branch_code: "",
    branch_address: "",
    cif_no: "",
    mobile_no: "",
    place: "",
    step_1_date: getToday(),
    corp_agent_name: "",
    contact_person_emailid: "",
  },
  details: {
    title: "",
    first_name: "",
    middle_name: "",
    last_name: "",
    dob: "",
    birth_place: "",
    pan: "",
    gender: "",
    caste_category: "",
    nationality: "",

    education: "",
    roll_no: "",
    board: "",
    month_of_passing: "",
    year_of_passing: "",
    profession: "",
    other_qualification: "",

    comm_house_no: "",
    comm_street: "",
    comm_city: "",
    comm_state: "",
    comm_district: "",
    comm_pincode: "",
    comm_contact_no: "",
    comm_mobile: "",
    comm_email: "",

    same_as_communication: false,

    perm_house_no: "",
    perm_street: "",
    perm_city: "",
    perm_state: "",
    perm_district: "",
    perm_pincode: "",
    perm_contact_no: "",
    perm_mobile: "",
    perm_email: "",

    composite_or_general: "",
    area_of_operations: "",
    exam_center_location: "",
    exam_language: "",
  },
  documents: {
    candidatePhoto: null,
    candidateSignature: null,
    panCard: null,
    addressProof: null,
    educationProof: null,
    employeeIdCard: null,
    otherDocument: null,
  },
};

const ApplicationContext = createContext<ApplicationContextType | null>(null);

export function ApplicationFormProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<ApplicationDraft>(initialDraft);
  const [completedStep, setCompletedStep] = useState(0);
  const [applicationId, setApplicationId] = useState<number | null>(null);
  const [applicationNumber, setApplicationNumber] = useState<string | null>(
    null,
  );
  const [applicationStatus, setApplicationStatus] = useState<string | null>(
    null,
  );

  const setApplication = (application: {
    id: number;
    applicationNumber: string;
    applicationStatus: string;
  }) => {
    setApplicationId(application.id);
    setApplicationNumber(application.applicationNumber);
    setApplicationStatus(application.applicationStatus);
  };

  const updateStep = (step: keyof ApplicationDraft, data: object) => {
    setDraft((prev) => ({
      ...prev,
      [step]: {
        ...prev[step],
        ...data,
      },
    }));
  };

  const completeStep = (step: number) => {
    setCompletedStep((prev) => Math.max(prev, step));
  };

  return (
    <ApplicationContext.Provider
      value={{
        draft,
        completedStep,
        applicationId,
        applicationNumber,
        applicationStatus,
        setApplication,
        updateStep,
        completeStep,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
}

export function useApplicationForm() {
  const context = useContext(ApplicationContext);

  if (!context) {
    throw new Error(
      "useApplicationForm must be used inside ApplicationFormProvider",
    );
  }

  return context;
}
