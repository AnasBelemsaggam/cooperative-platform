import { CreationGuide } from "@/features/portal/components/creation-guide";
import { RoleGate } from "@/features/auth/role-gate";

export default function CreateCooperativePage() {
  return <RoleGate role="cooperative"><CreationGuide /></RoleGate>;
}
