import { Badge } from "./ui";
export function Availability({ status }: { status: "unknown" | "available" | "unavailable" }) {
  return <Badge tone={status === "available" ? "success" : "warning"}>{status === "available" ? "Бэлэн" : status === "unavailable" ? "Нөөц дууссан" : "Нөөц баталгаажуулж байна"}</Badge>;
}
