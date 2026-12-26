<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><title>{{ $heading }}</title></head>
<body style="margin:0;padding:24px;background:#F3F4F6;font-family:Tahoma,Arial,sans-serif;color:#1F2328;">
  <table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #E4E4E7;">
    <tr><td style="background:#17191C;padding:24px;color:#fff;">
      <div style="color:#2DD4BF;font-size:12px;letter-spacing:2px;">{{ config('app.name') }}</div>
      <div style="font-size:20px;font-weight:bold;margin-top:8px;">{{ $heading }}</div>
    </td></tr>
    <tr><td style="padding:24px;">
      <table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px;line-height:1.7;">
        @foreach ($fields as $label => $value)
          @continue($value === null || $value === '')
          <tr>
            <td style="padding:8px 0;color:#52525B;width:35%;vertical-align:top;">{{ $label }}</td>
            <td style="padding:8px 0;white-space:pre-line;">{{ $value }}</td>
          </tr>
        @endforeach
      </table>
      @if ($adminUrl)
        <p style="margin:24px 0 0;">
          <a href="{{ $adminUrl }}" style="display:inline-block;background:#0F766E;color:#fff;text-decoration:none;padding:12px 24px;border-radius:16px;font-weight:bold;">افتح لوحة التحكم</a>
        </p>
      @endif
    </td></tr>
  </table>
</body>
</html>
