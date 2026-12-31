import { stageOf } from "../../constants/leadStages";

function StageBadge({ status }) {
  const stage = stageOf(status);
  return (
    <span className={`inline-block px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap ${stage.className}`}>
      {stage.label}
    </span>
  );
}

export default StageBadge;
