import { useEffect, useState } from "react";
import { Building2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useSaveSiteSettings, useSiteSettings } from "@/hooks/useSiteSettings";
import type { SiteSettingsInput } from "@shared/siteSettings";
import { LEGAL_ENTITY, resolveLegalEntity } from "@/lib/legalEntity";
import { pickLegalEntitySiteFields } from "@/lib/floatContact";
import { apiFetch } from "@/lib/queryClient";

function withLegalDefaults(data: SiteSettingsInput): SiteSettingsInput {
  const entity = resolveLegalEntity(data);
  return {
    ...data,
    companyName: data.companyName?.trim() || entity.companyName,
    taxCode: data.taxCode?.trim() || entity.taxCode,
    representative: data.representative?.trim() || entity.representative,
    supportHours: data.supportHours?.trim() || entity.supportHours,
    hotline: data.hotline?.trim() || entity.phone,
    email: data.email?.trim() || entity.email,
    address: data.address?.trim() || entity.address,
  };
}

/** Cpanel: pháp nhân + liên hệ footer (group-wide site_settings). */
export function LegalEntityAdmin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data, isLoading } = useSiteSettings("group");
  const saveMutation = useSaveSiteSettings("group");
  const [form, setForm] = useState<SiteSettingsInput | null>(null);

  useEffect(() => {
    if (data && form === null) setForm(withLegalDefaults(data));
  }, [data, form]);

  if (isLoading && !form) {
    return (
      <p className="text-sm text-muted-foreground py-4 text-center">Đang tải…</p>
    );
  }
  if (!form) return null;

  const set = <K extends keyof SiteSettingsInput>(
    key: K,
    value: SiteSettingsInput[K],
  ) => {
    setForm((p) => (p ? { ...p, [key]: value } : p));
  };

  const handleSave = async () => {
    try {
      const res = await apiFetch("/api/site-settings?portal=group");
      const latest = (res.ok ? await res.json() : data) as SiteSettingsInput;
      const payload: SiteSettingsInput = {
        ...latest,
        ...pickLegalEntitySiteFields(form),
      };
      const saved = await saveMutation.mutateAsync(payload);
      setForm({ ...saved });
      void queryClient.invalidateQueries({
        queryKey: ["/api/site-settings"],
        refetchType: "active",
      });
      toast({ title: "Đã lưu thông tin pháp nhân / footer" });
    } catch {
      toast({
        title: "Lỗi",
        description: "Không lưu được thông tin pháp nhân.",
        variant: "destructive",
      });
    }
  };

  const busy = saveMutation.isPending;

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-5 w-5 shrink-0" />
              Pháp nhân &amp; footer
            </CardTitle>
            <CardDescription className="mt-1">
              Hiển thị cột Thông tin liên hệ trên chân trang và dòng công bố pháp
              nhân. Để trống một ô sẽ dùng giá trị mặc định thương hiệu.
            </CardDescription>
          </div>
          <Button size="sm" disabled={busy} onClick={() => void handleSave()}>
            <Save className="h-4 w-4 mr-1.5" />
            {busy ? "Đang lưu…" : "Lưu"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Tên công ty</Label>
            <Input
              value={form.companyName || ""}
              onChange={(e) => set("companyName", e.target.value)}
              placeholder={LEGAL_ENTITY.companyName}
              disabled={busy}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Người đại diện</Label>
            <Input
              value={form.representative || ""}
              onChange={(e) => set("representative", e.target.value)}
              placeholder={LEGAL_ENTITY.representative}
              disabled={busy}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Mã số thuế</Label>
            <Input
              value={form.taxCode || ""}
              onChange={(e) => set("taxCode", e.target.value)}
              placeholder={LEGAL_ENTITY.taxCode}
              disabled={busy}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Số điện thoại / Zalo</Label>
            <Input
              value={form.hotline || ""}
              onChange={(e) => set("hotline", e.target.value)}
              placeholder={LEGAL_ENTITY.phone}
              disabled={busy}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input
              value={form.email || ""}
              onChange={(e) => set("email", e.target.value)}
              placeholder={LEGAL_ENTITY.email}
              disabled={busy}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Giờ hỗ trợ</Label>
            <Input
              value={form.supportHours || ""}
              onChange={(e) => set("supportHours", e.target.value)}
              placeholder={LEGAL_ENTITY.supportHours}
              disabled={busy}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Địa chỉ trụ sở</Label>
            <Textarea
              value={form.address || ""}
              onChange={(e) => set("address", e.target.value)}
              placeholder={LEGAL_ENTITY.address}
              rows={2}
              disabled={busy}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Số điện thoại cũng dùng cho nút gọi nổi (cùng tab). Lưu ở đây sẽ cập
          nhật cả footer.
        </p>
      </CardContent>
    </Card>
  );
}
