import type { Product } from "@/domain/catalog";
import styles from "./product-detail.module.css";

export function FilterStages({ stages }: { stages: Product["filterStages"] }) {
  if (!stages?.length) return null;
  return <div className={styles.filterStages}><h3>5 шатлалт шүүлтүүрийн систем</h3><p className="small muted">Компанийн өгсөн бүтээгдэхүүний танилцуулгад үндэслэв.</p><ol>{stages.map((stage, index) => <li key={stage.name}><span className={styles.stageNumber}>{index + 1}</span><div><h4>{stage.name}</h4><p>{stage.description}</p></div></li>)}</ol></div>;
}
