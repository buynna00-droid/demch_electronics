import type { PaymentStatus } from "@/domain/models";
import { Badge } from "./ui";
const labels:Record<PaymentStatus,string>={unpaid:"Төлбөр төлөгдөөгүй",pending:"Төлбөрийн баталгаажуулалт хүлээгдэж байна",paid:"Төлбөр баталгаажсан",failed:"Төлбөр амжилтгүй",cancelled:"Төлбөрийн оролдлого цуцлагдсан"};
export function PaymentStatusBadge({status}:{status:PaymentStatus}){return <Badge tone={status==="paid"?"success":status==="failed"?"error":"warning"}>{labels[status]}</Badge>;}
export function OrderDeliveryAndDocuments({delivery,documents}:{delivery:{date:string|null;time:string};documents:{kind:string;status:string;recipient_email:string}[]}) {
  return <>{(delivery.date || delivery.time) && <div><h3>Хүргэлтийн хүссэн цаг</h3><p>{delivery.date} {delivery.time}</p><p className="small muted">Ажилтан баталгаажуулна.</p></div>}{documents.length>0 && <div className="stack"><h3>Имэйл, И-Баримт</h3>{documents.map(document=><p key={document.kind} className="small">{document.kind==="ebarimt" ? "И-Баримт" : "Захиалгын имэйл"}: {document.status==="sent" ? "Илгээгдсэн" : document.status==="failed" ? "Илгээлт амжилтгүй" : document.status==="pending" ? "Илгээлт хүлээгдэж байна" : "Холболт хүлээгдэж байна — илгээгдээгүй"}</p>)}<p className="small muted" style={{overflowWrap:"anywhere"}}>Бүртгэлтэй имэйл: {documents[0].recipient_email}</p></div>}</>;
}
export function OrderPaymentInstructions({status,method,instructions,number}:{status:PaymentStatus;method:string;instructions:Record<string,string>;number:string}) {
  if(status==="paid")return <p>Төлбөр системд баталгаажсан байна.</p>;
  if(method==="bank-transfer")return <div className="stack"><p>Банк: {instructions.bank}</p><p>Данс: {instructions.account}</p><p>Хүлээн авагч: {instructions.beneficiary}</p><p style={{overflowWrap:"anywhere"}}>Гүйлгээний утга: {number}</p><p className="small muted">Шилжүүлгийг ажилтан баталгаажуулах хүртэл төлбөр төлөгдөөгүй төлөвтэй байна.</p></div>;
  if(method==="cod")return <p>Хүргэлтийн үед төлөхөөр сонгосон. Одоогоор төлбөр төлөгдөөгүй.</p>;
  return <p>{labels[status]}. Асуудал гарвал захиалгын дугаараар холбогдоно уу.</p>;
}
