import GridBackground from "./GridBackground";
import GradientOrbs from "./GradientOrbs";
import ParticleBackground from "./ParticleBackground";

/** Decorative layers only. Hidden from assistive tech so they are not read or flagged as unlabeled content. */
const BackgroundSystem = () => (
  <div aria-hidden="true">
    <GridBackground />
    <GradientOrbs />
    <ParticleBackground />
  </div>
);

export default BackgroundSystem;
