"use client";
import { Button, ButtonLink } from "@/components/ui";
export default function ErrorPage({ reset }: { reset: () => void }) { return <div className="container section stack"><h1>Мэдээлэл ачаалж чадсангүй.</h1><p>Дахин оролдоно уу. Асуудал үргэлжилбэл бидэнтэй холбогдоорой.</p><div className="row"><Button onClick={reset}>Дахин оролдох</Button><ButtonLink href="/contact" variant="secondary">Холбоо барих</ButtonLink></div></div>; }
