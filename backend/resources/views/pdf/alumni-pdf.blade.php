<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>Alumni Mentorship — Application #{{ $meta['application_id'] }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 10px; line-height: 1.5; color: #1a1a1a; background: #fff; }
        @page { margin: 18mm 14mm 22mm 14mm; }
        .header { text-align: center; border-bottom: 3px solid #7c3aed; padding-bottom: 12px; margin-bottom: 14px; }
        .header-institute { font-size: 17px; font-weight: bold; color: #5b21b6; letter-spacing: 0.5px; margin-bottom: 2px; }
        .header-subtitle { font-size: 10px; color: #555; }
        .header-dept { font-size: 12px; font-weight: bold; color: #333; margin-top: 6px; }
        .header-doc-title { font-size: 13px; font-weight: bold; color: #fff; background: linear-gradient(90deg, #7c3aed, #6d28d9); display: inline-block; padding: 4px 20px; border-radius: 4px; margin-top: 8px; }
        .meta-bar { background: #f5f3ff; border: 1px solid #ddd6fe; border-radius: 4px; padding: 8px 12px; margin-bottom: 14px; font-size: 9.5px; }
        .meta-bar table { width: 100%; border: none; }
        .meta-bar td { padding: 3px 6px; vertical-align: top; border: none; }
        .meta-label { font-weight: bold; color: #5b21b6; font-size: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
        .section-title { font-size: 11px; font-weight: bold; color: #5b21b6; text-transform: uppercase; letter-spacing: 0.6px; border-bottom: 2px solid #7c3aed; padding-bottom: 4px; margin: 12px 0 8px 0; }
        .info-table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
        .info-table td { padding: 5px 8px; font-size: 9.5px; border-bottom: 1px solid #f0f0f0; vertical-align: top; }
        .info-table .label { width: 32%; font-weight: 600; color: #555; background: #fafafa; }
        .info-table .value { width: 68%; color: #1a1a1a; }
        .description-block { background: #fafafa; border-left: 3px solid #7c3aed; padding: 8px 12px; margin: 6px 0; font-size: 9.5px; line-height: 1.6; color: #333; white-space: pre-wrap; }
        .footer { position: fixed; bottom: 0; left: 0; right: 0; text-align: center; font-size: 7.5px; color: #999; border-top: 1px solid #e0e0e0; padding-top: 6px; }
    </style>
</head>
<body>

    <div class="footer">
        Career Development Centre, IIT (ISM) Dhanbad — Alumni Mentorship Programme<br>
        Generated on: {{ $generated_at }}
    </div>

    <div class="header">
        <div class="header-institute">INDIAN INSTITUTE OF TECHNOLOGY (ISM) DHANBAD</div>
        <div class="header-subtitle">Career Development Centre</div>
        <div class="header-dept">Alumni Mentorship Programme</div>
        <div><span class="header-doc-title">APPLICATION SUMMARY</span></div>
    </div>

    <div class="meta-bar">
        <table>
            <tr>
                <td>
                    <span class="meta-label">Application ID</span><br>
                    <strong>#{{ $meta['application_id'] }}</strong>
                </td>
                <td>
                    <span class="meta-label">Status</span><br>
                    <strong>{{ $meta['status'] }}</strong>
                </td>
                <td>
                    <span class="meta-label">Submitted (IST)</span><br>
                    <strong>{{ $meta['submitted_at'] }}</strong>
                </td>
            </tr>
        </table>
    </div>

    <div class="section-title">Applicant details</div>
    <table class="info-table">
        <tr><td class="label">Full name</td><td class="value">{{ $applicant['full_name'] }}</td></tr>
        <tr><td class="label">Email</td><td class="value">{{ $applicant['email'] }}</td></tr>
        <tr><td class="label">Phone</td><td class="value">{{ $applicant['phone_number'] }}</td></tr>
        <tr><td class="label">Year of degree completion</td><td class="value">{{ $applicant['year_of_completion'] }}</td></tr>
        <tr><td class="label">Programme</td><td class="value">{{ $applicant['programme'] }}</td></tr>
        <tr><td class="label">Department</td><td class="value">{{ $applicant['department'] }}</td></tr>
        <tr><td class="label">Branch / specialisation</td><td class="value">{{ $applicant['branch'] }}</td></tr>
    </table>

    <div class="section-title">Professional profile</div>
    <table class="info-table">
        <tr><td class="label">Current role / designation</td><td class="value">{{ $applicant['current_job'] }}</td></tr>
        <tr><td class="label">Organisation</td><td class="value">{{ $applicant['organisation'] }}</td></tr>
        <tr><td class="label">LinkedIn</td><td class="value">{{ $applicant['linkedin_url'] }}</td></tr>
    </table>

    <div class="section-title">Mentorship</div>
    <table class="info-table">
        <tr><td class="label">Areas of interest</td><td class="value">{{ $applicant['areas_of_interest'] }}</td></tr>
    </table>

    @if(!empty($applicant['general_comments']))
        <div class="section-title">Additional comments</div>
        <div class="description-block">{{ $applicant['general_comments'] }}</div>
    @endif

</body>
</html>
