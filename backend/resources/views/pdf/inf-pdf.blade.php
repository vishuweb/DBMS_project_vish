<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>INF - {{ $meta['inf_code'] }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 10px; line-height: 1.5; color: #1a1a1a; background: #fff; }
        @page { margin: 20mm 15mm 30mm 15mm; }
        .header { text-align: center; border-bottom: 3px solid #7d0000; padding-bottom: 12px; margin-bottom: 16px; }
        .header-institute { font-size: 18px; font-weight: bold; color: #7d0000; letter-spacing: 1px; margin-bottom: 2px; }
        .header-subtitle { font-size: 11px; color: #555; margin-bottom: 1px; }
        .header-dept { font-size: 13px; font-weight: bold; color: #333; margin-top: 6px; letter-spacing: 0.5px; }
        .header-doc-title { font-size: 14px; font-weight: bold; color: #fff; background: #7d0000; display: inline-block; padding: 4px 24px; border-radius: 4px; margin-top: 8px; letter-spacing: 1px; }
        .meta-bar { background: #fdf2f2; border: 1px solid #e8c4c4; border-radius: 4px; padding: 8px 14px; margin-bottom: 16px; }
        .meta-bar table { width: 100%; border: none; }
        .meta-bar td { padding: 2px 8px; font-size: 9.5px; border: none; }
        .meta-label { font-weight: bold; color: #7d0000; text-transform: uppercase; font-size: 8px; letter-spacing: 0.5px; }
        .meta-value { font-weight: 600; color: #333; font-size: 10px; }
        .section { margin-bottom: 14px; page-break-inside: auto; }
        .section-title { font-size: 11px; font-weight: bold; color: #7d0000; text-transform: uppercase; letter-spacing: 0.8px; border-bottom: 2px solid #7d0000; padding-bottom: 4px; margin-bottom: 8px; }
        .section-number { display: inline-block; background: #7d0000; color: #fff; width: 18px; height: 18px; text-align: center; line-height: 18px; border-radius: 3px; font-size: 9px; font-weight: bold; margin-right: 6px; }
        .info-table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
        .info-table td { padding: 5px 8px; font-size: 9.5px; border-bottom: 1px solid #f0f0f0; vertical-align: top; }
        .info-table .label { width: 30%; font-weight: 600; color: #555; background: #fafafa; }
        .info-table .value { width: 70%; color: #1a1a1a; }
        .data-table { width: 100%; border-collapse: collapse; margin-bottom: 8px; font-size: 9px; table-layout: fixed; }
        .data-table th { background: #7d0000; color: #fff; padding: 6px 8px; text-align: left; font-weight: 600; font-size: 8.5px; text-transform: uppercase; letter-spacing: 0.3px; }
        .data-table td { padding: 5px 8px; border-bottom: 1px solid #eee; vertical-align: top; word-wrap: break-word; overflow-wrap: anywhere; }
        .data-table tr:nth-child(even) td { background: #fafafa; }
        .tag { display: inline-block; background: #fdf2f2; color: #7d0000; padding: 2px 8px; border-radius: 3px; font-size: 8.5px; font-weight: 600; margin: 1px 2px; border: 1px solid #e8c4c4; }
        .tag-green { background: #ecfdf5; color: #065f46; border-color: #a7f3d0; }
        .description-block { background: #fafafa; border-left: 3px solid #7d0000; padding: 8px 12px; margin: 6px 0; font-size: 9.5px; line-height: 1.6; color: #333; white-space: pre-wrap; }
        .round-card { border: 1px solid #e5e7eb; border-radius: 4px; padding: 8px 12px; margin-bottom: 6px; page-break-inside: avoid; }
        .round-number { display: inline-block; background: #7d0000; color: #fff; width: 22px; height: 22px; text-align: center; line-height: 22px; border-radius: 4px; font-size: 10px; font-weight: bold; margin-right: 8px; float: left; }
        .round-title { font-weight: 700; font-size: 10px; color: #1a1a1a; }
        .round-meta { font-size: 8.5px; color: #666; margin-top: 2px; }
        .round-desc { font-size: 9px; color: #444; margin-top: 3px; clear: both; }
        .note-box { background: #fffbeb; border: 1px solid #fde68a; border-radius: 4px; padding: 8px 12px; margin: 6px 0; font-size: 9px; color: #92400e; }
        .note-box-label { font-weight: bold; font-size: 8px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 3px; }
        .footer { position: fixed; bottom: 0; left: 0; right: 0; text-align: center; font-size: 7.5px; color: #999; border-top: 1px solid #e0e0e0; padding-top: 6px; padding-bottom: 2px; }
        .footer-line { margin-bottom: 1px; }
        .status-badge { display: inline-block; padding: 2px 10px; border-radius: 3px; font-size: 9px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; }
        .status-approved { background: #dcfce7; color: #166534; }
        .status-submitted { background: #fef3c7; color: #92400e; }
        .status-rejected { background: #fee2e2; color: #991b1b; }
        .status-reverted { background: #fdf2f2; color: #7d0000; }
        .status-draft { background: #f1f5f9; color: #475569; }
    </style>
</head>
<body>

    <div class="footer">
        <div class="footer-line">Career Development Centre, IIT (ISM) Dhanbad — Jharkhand 826004, India</div>
        <div class="footer-line">This is a system-generated document. | Generated on: {{ $generated_at }}</div>
    </div>

    <div class="header">
        <div class="header-institute">INDIAN INSTITUTE OF TECHNOLOGY (ISM) DHANBAD</div>
        <div class="header-subtitle">(An Institute of National Importance under MHRD, Govt. of India)</div>
        <div class="header-dept">Career Development Centre</div>
        <div><span class="header-doc-title">INTERNSHIP NOTIFICATION FORM</span></div>
    </div>

    <div class="meta-bar">
        <table>
            <tr>
                <td>
                    <span class="meta-label">INF Code</span><br>
                    <span class="meta-value">{{ $meta['inf_code'] }}</span>
                </td>
                <td>
                    <span class="meta-label">Recruitment Cycle</span><br>
                    <span class="meta-value">{{ $meta['recruitment_cycle'] }}</span>
                </td>
                <td>
                    <span class="meta-label">Submitted On</span><br>
                    <span class="meta-value">{{ $meta['submitted_at'] }}</span>
                </td>
                <td>
                    <span class="meta-label">Status</span><br>
                    <span class="status-badge status-{{ strtolower(str_replace(' ', '-', $meta['status'])) }}">{{ $meta['status'] }}</span>
                </td>
            </tr>
        </table>
    </div>

    <div class="section">
        <div class="section-title"><span class="section-number">1</span> Company Details</div>
        <table class="info-table">
            <tr>
                <td class="label">Company Name</td>
                <td class="value"><strong>{{ $company['name'] }}</strong></td>
            </tr>
            <tr>
                <td class="label">Industry / Sector</td>
                <td class="value">{{ $company['industry'] }}</td>
            </tr>
            <tr>
                <td class="label">Website</td>
                <td class="value">{{ $company['website'] }}</td>
            </tr>
            <tr>
                <td class="label">Headquarters</td>
                <td class="value">{{ $company['address'] }}</td>
            </tr>
            <tr>
                <td class="label">Official Email</td>
                <td class="value">{{ $company['email'] }}</td>
            </tr>
            <tr>
                <td class="label">Official Phone</td>
                <td class="value">{{ $company['phone'] }}</td>
            </tr>
        </table>
        @if(!empty($company['about']) && $company['about'] !== 'N/A')
            <div class="description-block">{{ $company['about'] }}</div>
        @endif
        @if(!empty($company['contacts']))
            <div style="margin-top: 8px;">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Contact Person</th>
                            <th>Designation</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Type</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($company['contacts'] as $contact)
                            <tr>
                                <td>{{ $contact['name'] }}</td>
                                <td>{{ $contact['designation'] }}</td>
                                <td>{{ $contact['email'] }}</td>
                                <td>{{ $contact['phone'] }}</td>
                                <td>{{ $contact['type'] }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </div>

    <div class="section">
        <div class="section-title"><span class="section-number">2</span> Internship Profile</div>
        <table class="info-table">
            <tr>
                <td class="label">Designation</td>
                <td class="value"><strong>{{ $internship['designation'] }}</strong></td>
            </tr>
            <tr>
                <td class="label">Contact Person</td>
                <td class="value">{{ $internship['contact_name'] }}</td>
            </tr>
            <tr>
                <td class="label">Department / Function</td>
                <td class="value">{{ $internship['department_function'] }}</td>
            </tr>
            <tr>
                <td class="label">Internship Type</td>
                <td class="value">{{ $internship['internship_type'] }}</td>
            </tr>
            <tr>
                <td class="label">Duration</td>
                <td class="value">{{ $internship['duration_weeks'] }}</td>
            </tr>
            <tr>
                <td class="label">Tentative Start Date</td>
                <td class="value">{{ $internship['start_date'] }}</td>
            </tr>
            <tr>
                <td class="label">Location</td>
                <td class="value">{{ $internship['location_text'] }} ({{ $internship['location_type'] }})</td>
            </tr>
            <tr>
                <td class="label">Interns Expected</td>
                <td class="value">{{ $internship['min_recruits'] }} – {{ $internship['max_recruits'] }}</td>
            </tr>
        </table>
        @if($internship['job_description'] !== 'N/A')
            <div style="margin-top: 6px;">
                <div style="font-weight:600; font-size:9px; color:#555; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:3px;">Description</div>
                <div class="description-block">{{ $internship['job_description'] }}</div>
            </div>
        @endif
        @if($internship['responsibilities'] !== 'N/A')
            <div style="margin-top: 6px;">
                <div style="font-weight:600; font-size:9px; color:#555; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:3px;">Responsibilities</div>
                <div class="description-block">{{ $internship['responsibilities'] }}</div>
            </div>
        @endif
        @if(!empty($internship['skills_required']))
            <div style="margin-top: 6px;">
                <div style="font-weight:600; font-size:9px; color:#555; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:4px;">Skills Required</div>
                <div>
                    @foreach($internship['skills_required'] as $skill)
                        <span class="tag">{{ $skill }}</span>
                    @endforeach
                </div>
            </div>
        @endif
    </div>

    <div class="section">
        <div class="section-title"><span class="section-number">3</span> Stipend &amp; PPO</div>
        <div style="font-size:9px; color:#666; margin-bottom:6px;">Currency: <strong>{{ $stipend['currency'] }}</strong></div>
        @if(!empty($stipend['base_monthly']))
            <table class="info-table">
                <tr>
                    <td class="label">Base Monthly Stipend</td>
                    <td class="value"><strong>{{ $stipend['base_monthly'] }}</strong></td>
                </tr>
            </table>
        @endif
        @if(!empty($stipend['stipend_breakup']))
            <div class="note-box" style="margin-top:4px;">
                <div class="note-box-label">Stipend break-up</div>
                {{ $stipend['stipend_breakup'] }}
            </div>
        @endif
        @foreach($stipend['programs'] as $prog)
            <div style="margin-bottom:8px; border:1px solid #e5e7eb; border-radius:4px; overflow:hidden;">
                <div style="background:#fdf2f2; padding:5px 10px; font-weight:700; font-size:9.5px; color:#7d0000; border-bottom:1px solid #e8c4c4;">
                    {{ $prog['program'] }}
                </div>
                <table class="info-table" style="margin-bottom:0;">
                    <tr>
                        <td class="label">Monthly Stipend</td>
                        <td class="value">{{ $prog['monthly_stipend'] }}</td>
                    </tr>
                    <tr>
                        <td class="label">Total Stipend (max)</td>
                        <td class="value">{{ $prog['total_stipend'] }}</td>
                    </tr>
                </table>
            </div>
        @endforeach

        <div style="margin-top:10px; padding:8px 10px; background:#fffbeb; border:1px solid #fde68a; border-radius:4px;">
            <div style="font-weight:700; font-size:9.5px; color:#92400e; margin-bottom:4px;">Pre-Placement Offer (PPO)</div>
            <table class="info-table" style="margin-bottom:0;">
                <tr>
                    <td class="label">PPO Available</td>
                    <td class="value">{{ $ppo['available'] }}</td>
                </tr>
                <tr>
                    <td class="label">Indicative PPO CTC</td>
                    <td class="value">{{ $ppo['ctc'] }}</td>
                </tr>
                <tr>
                    <td class="label">PPO Details</td>
                    <td class="value">{{ $ppo['details'] }}</td>
                </tr>
            </table>
        </div>
    </div>

    <div class="section">
        <div class="section-title"><span class="section-number">4</span> Eligibility Criteria</div>
        <table class="info-table">
            <tr>
                <td class="label">Minimum CGPA</td>
                <td class="value">@if($eligibility['min_cgpa'] === 'N/A') N/A @else {{ $eligibility['min_cgpa'] }} / 10 @endif</td>
            </tr>
            <tr>
                <td class="label">Max Backlogs Allowed</td>
                <td class="value">{{ $eligibility['max_backlogs_allowed'] }}</td>
            </tr>
            <tr>
                <td class="label">Active Backlogs Allowed</td>
                <td class="value">{{ $eligibility['active_backlogs_allowed'] }}</td>
            </tr>
            <tr>
                <td class="label">Min Class 10th Percentage</td>
                <td class="value">{{ $eligibility['min_class_10_percent'] }}</td>
            </tr>
            <tr>
                <td class="label">Min Class 12th Percentage</td>
                <td class="value">{{ $eligibility['min_class_12_percent'] }}</td>
            </tr>
        </table>
        @if(!empty($eligibility['allowed_genders']))
            <div style="margin-top: 6px;">
                <div style="font-weight:600; font-size:9px; color:#555; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:4px;">Open to Genders</div>
                @foreach($eligibility['allowed_genders'] as $g)
                    <span class="tag tag-green">{{ $g }}</span>
                @endforeach
            </div>
        @endif
        @if(!empty($eligibility['allowed_programs']))
            <div style="margin-top: 6px;">
                <div style="font-weight:600; font-size:9px; color:#555; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:4px;">Eligible Programs / Branches</div>
                @foreach($eligibility['allowed_programs'] as $p)
                    <span class="tag">{{ $p }}</span>
                @endforeach
            </div>
        @endif

        @if(!empty($eligibility['wizard']['is_matrix']))
            <div style="margin-top: 10px;">
                <div style="font-weight:600; font-size:9px; color:#555; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:6px;">Eligible programmes &amp; branches</div>
                @foreach($eligibility['wizard']['sections'] as $sec)
                    <div style="margin-bottom:8px; border:1px solid #e5e7eb; border-radius:4px; overflow:hidden;">
                        <div style="background:#fdf2f2; padding:5px 10px; font-weight:700; font-size:9.5px; color:#7d0000;">{{ $sec['title'] }}</div>
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Branch / programme</th>
                                    <th>Min. CGPA</th>
                                    <th>Max backlogs</th>
                                </tr>
                            </thead>
                            <tbody>
                                @foreach($sec['rows'] as $row)
                                    <tr>
                                        <td>{{ $row['branch'] }}</td>
                                        <td>{{ $row['min_cgpa'] }}</td>
                                        <td>{{ $row['max_backlogs'] }}</td>
                                    </tr>
                                @endforeach
                            </tbody>
                        </table>
                    </div>
                @endforeach
                @if(!empty($eligibility['wizard']['phd']))
                    <div class="note-box" style="margin-top:4px;">
                        <div class="note-box-label">Ph.D (GATE / NET)</div>
                        {{ $eligibility['wizard']['phd'] }}
                    </div>
                @endif
                @if(!empty($eligibility['wizard']['ma']))
                    <div class="note-box" style="margin-top:4px;">
                        <strong>M.A. Digital Humanities:</strong> Yes
                    </div>
                @endif
            </div>
        @endif

        @if(!empty($eligibility['additional_text']))
            <div class="note-box" style="margin-top:6px;">
                <div class="note-box-label">Additional Eligibility Notes</div>
                {{ $eligibility['additional_text'] }}
            </div>
        @endif
    </div>

    @if(!empty($selection))
    <div class="section">
        <div class="section-title"><span class="section-number">5</span> Selection Process</div>
        @foreach($selection as $round)
            <div class="round-card">
                <span class="round-number">{{ $round['order'] }}</span>
                <span class="round-title">{{ $round['type'] }}</span>
                <div class="round-meta">
                    Mode: {{ $round['mode'] }} &nbsp;·&nbsp; Duration: {{ $round['duration'] }}
                </div>
                @if($round['description'] !== 'N/A')
                    <div class="round-desc">{{ $round['description'] }}</div>
                @endif
            </div>
        @endforeach
    </div>
    @endif

    @if(!empty($additional['additional_details']) || !empty($additional['admin_notes']))
    <div class="section">
        <div class="section-title"><span class="section-number">6</span> Additional Notes</div>
        @if(!empty($additional['additional_details']))
            <div class="description-block">{{ $additional['additional_details'] }}</div>
        @endif
        @if(!empty($additional['admin_notes']))
            <div class="note-box" style="margin-top:6px;">
                <div class="note-box-label">Admin Remarks</div>
                {{ $additional['admin_notes'] }}
            </div>
        @endif
    </div>
    @endif

    @if(!empty($meta['approved_at']))
    <div class="section">
        <div style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:4px; padding:8px 14px;">
            <table style="width:100%; border:none;">
                <tr>
                    <td style="border:none; padding:2px 4px;">
                        <span style="font-weight:600; font-size:8px; text-transform:uppercase; letter-spacing:0.5px; color:#065f46;">Approved On</span><br>
                        <span style="font-weight:700; font-size:10px; color:#065f46;">{{ $meta['approved_at'] }}</span>
                    </td>
                </tr>
            </table>
        </div>
    </div>
    @endif

</body>
</html>
