<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $formType }} {{ $formCode }} — {{ $actionContext }}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f4f6f9;
            margin: 0;
            padding: 0;
            color: #333;
        }
        .email-container {
            max-width: 640px;
            margin: 24px auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        .email-header {
            background: linear-gradient(135deg, #7d0000, #4a0000);
            color: #fff;
            padding: 28px 32px;
        }
        .email-header h1 {
            margin: 0 0 6px;
            font-size: 20px;
            font-weight: 700;
        }
        .email-header p {
            margin: 0;
            font-size: 14px;
            opacity: 0.85;
        }
        .email-body {
            padding: 28px 32px;
        }
        .meta-row {
            display: flex;
            margin-bottom: 6px;
            font-size: 14px;
            line-height: 1.6;
        }
        .meta-label {
            font-weight: 600;
            color: #64748b;
            min-width: 120px;
        }
        .meta-value {
            color: #0f172a;
        }
        .changes-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            font-size: 13px;
        }
        .changes-table th {
            background: #f8fafc;
            text-align: left;
            padding: 10px 14px;
            font-weight: 700;
            color: #475569;
            text-transform: uppercase;
            font-size: 11px;
            letter-spacing: 0.5px;
            border-bottom: 2px solid #e2e8f0;
        }
        .changes-table td {
            padding: 10px 14px;
            border-bottom: 1px solid #f1f5f9;
            vertical-align: top;
        }
        .changes-table tr:last-child td {
            border-bottom: none;
        }
        .field-name {
            font-weight: 600;
            color: #334155;
        }
        .old-value {
            color: #dc2626;
            text-decoration: line-through;
            opacity: 0.8;
        }
        .new-value {
            color: #16a34a;
            font-weight: 600;
        }
        .email-footer {
            padding: 20px 32px;
            background: #f8fafc;
            border-top: 1px solid #e2e8f0;
            font-size: 12px;
            color: #94a3b8;
            text-align: center;
        }
        .no-changes {
            padding: 16px;
            background: #f0fdf4;
            border-radius: 8px;
            color: #166534;
            font-size: 14px;
            text-align: center;
            margin-top: 16px;
        }
    </style>
</head>
<body>
    <div class="email-container">
        {{-- Header --}}
        <div class="email-header">
            <h1>{{ $actionContext }}</h1>
            <p>{{ $formType }} {{ $formCode }} — {{ $companyName }}</p>
        </div>

        {{-- Body --}}
        <div class="email-body">
            <div class="meta-row">
                <span class="meta-label">Form Type:</span>
                <span class="meta-value">{{ $formType }}</span>
            </div>
            <div class="meta-row">
                <span class="meta-label">Form Code:</span>
                <span class="meta-value">{{ $formCode }}</span>
            </div>
            <div class="meta-row">
                <span class="meta-label">Company:</span>
                <span class="meta-value">{{ $companyName }}</span>
            </div>
            <div class="meta-row">
                <span class="meta-label">Changed By:</span>
                <span class="meta-value">{{ $changedByName }} ({{ ucfirst($changedByRole) }})</span>
            </div>
            <div class="meta-row">
                <span class="meta-label">When:</span>
                <span class="meta-value">{{ $changedAt }}</span>
            </div>

            @if(count($changes) > 0)
                <table class="changes-table">
                    <thead>
                        <tr>
                            <th>Field</th>
                            <th>Old Value</th>
                            <th>New Value</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($changes as $change)
                            <tr>
                                <td class="field-name">{{ ucwords(str_replace('_', ' ', $change['field'])) }}</td>
                                <td class="old-value">{{ $change['old'] ?? '—' }}</td>
                                <td class="new-value">{{ $change['new'] ?? '—' }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            @else
                <div class="no-changes">
                    No field-level changes detected for this event.
                </div>
            @endif
        </div>

        {{-- Footer --}}
        <div class="email-footer">
            This is an automated notification from the CDC Portal, IIT (ISM) Dhanbad.<br>
            Please do not reply to this email.
        </div>
    </div>
</body>
</html>
