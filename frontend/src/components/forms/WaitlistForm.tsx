import LeadForm from "./LeadForm";

/** Compact "tell me when applications open" form. `cohort` is the cohort key, e.g. "c01". */
const WaitlistForm = ({ cohort, className }: { cohort?: string; className?: string }) => (
  <LeadForm type="waitlist" hidden={cohort ? { cohort } : {}} className={className} />
);

export default WaitlistForm;
