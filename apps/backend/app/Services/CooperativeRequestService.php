<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\CooperativeRequestRepository;
use App\Repositories\RequestActivityLogRepository;
use Throwable;

final class CooperativeRequestService
{
    public function __construct(
        private readonly CooperativeRequestRepository $requests = new CooperativeRequestRepository(),
        private readonly RequestActivityLogRepository $activity = new RequestActivityLogRepository(),
    ) {}

    /** @param array<string, mixed> $payload */
    public function submit(array $payload, ?int $userId = null): array
    {
        $errors = $this->validate($payload);

        if ($errors !== []) {
            return ['ok' => false, 'errors' => $errors];
        }

        try {
            return ['ok' => true, 'data' => $this->requests->create($this->normalize($payload), $userId)];
        } catch (Throwable $exception) {
            return [
                'ok' => false,
                'errors' => ['request' => ['Impossible d’enregistrer la demande pour le moment. Veuillez réessayer.']],
            ];
        }
    }

    /** @return array<int, array<string, mixed>> */
    public function latest(): array
    {
        try {
            return $this->requests->latest();
        } catch (Throwable) {
            return [];
        }
    }

    public function exportExcel(?int $requestId = null): ?string
    {
        $requests = $requestId === null
            ? $this->requests->exportRows()
            : array_filter([$this->requests->find($requestId)]);

        if ($requestId !== null && $requests === []) {
            return null;
        }

        $sheets = [];

        foreach ($requests as $request) {
            $payload = is_array($request['payload'] ?? null) ? $request['payload'] : [];
            $province = trim((string) ($payload['province'] ?? ''));
            if ($province === '') {
                $province = 'Non classees';
            }

            $sheets[$province][] = $this->exportRow($request);
        }

        if ($sheets === []) {
            $sheets['Cooperatives'] = [];
        }

        return $this->xlsx($sheets, $requests);

        $headers = [
            'Province',
            'Commune Rurale',
            'Adresse',
            'Nom de la Coopérative/GIE',
            'Date de création',
            "Domaine d'activité",
            'Nombre des Adhérents',
            'Taux de femmes adherentes',
            'Agrément ONSSA',
            "L'OP a déjà bénéficié du matériels / aménagement",
            'Besoin en matériels et aménagement des locaux',
            'ORGANISME',
            'Président - Nom et prénom',
            'Président - Coordonnées',
            'Statut du dossier',
            'Référence',
        ];

        $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        $xml .= '<?mso-application progid="Excel.Sheet"?>' . "\n";
        $xml .= '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' . "\n";
        $xml .= '<Styles>';
        $xml .= '<Style ss:ID="Header"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#0f4a3f" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#ffffff"/></Borders></Style>';
        $xml .= '<Style ss:ID="Text"><Alignment ss:Vertical="Top" ss:WrapText="1"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#d9e3dd"/></Borders></Style>';
        $xml .= '<Style ss:ID="Number"><Alignment ss:Horizontal="Center" ss:Vertical="Top" ss:WrapText="1"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#d9e3dd"/></Borders></Style>';
        $xml .= '</Styles>' . "\n";

        foreach ($sheets as $province => $rows) {
            $xml .= '<Worksheet ss:Name="' . $this->xml($this->sheetName($province)) . '"><Table>' . "\n";
            foreach ([92, 116, 170, 190, 92, 130, 88, 92, 95, 145, 170, 105, 150, 180, 115, 120] as $width) {
                $xml .= '<Column ss:Width="' . $width . '"/>' . "\n";
            }
            $xml .= '<Row ss:Height="34">';
            foreach ($headers as $header) {
                $xml .= $this->cell($header, 'String', 'Header');
            }
            $xml .= '</Row>' . "\n";

            foreach ($rows as $request) {
                $payload = is_array($request['payload'] ?? null) ? $request['payload'] : [];
                $contact = trim((string) ($payload['contactName'] ?? ''));
                $phone = trim((string) ($payload['phone'] ?? ''));
                $email = trim((string) ($payload['email'] ?? ''));
                $coordinates = trim($phone . ($phone !== '' && $email !== '' ? ' / ' : '') . $email);
                $creationDate = trim((string) ($payload['creationDate'] ?? ''));
                if ($creationDate === '') {
                    $creationDate = $request['submittedAt'] ? substr((string) $request['submittedAt'], 0, 10) : '';
                }

                $xml .= '<Row>';
                $xml .= $this->cell((string) ($payload['province'] ?? ''), 'String');
                $xml .= $this->cell((string) ($payload['communeRurale'] ?? ''), 'String');
                $xml .= $this->cell((string) ($request['address'] ?? $payload['address'] ?? ''), 'String');
                $xml .= $this->cell((string) ($request['cooperativeName'] ?? ''), 'String');
                $xml .= $this->cell($creationDate, 'String');
                $xml .= $this->cell((string) ($payload['categoryName'] ?? $request['description'] ?? ''), 'String');
                $xml .= $this->cell((string) ($request['membersCount'] ?? ''), is_numeric($request['membersCount'] ?? null) ? 'Number' : 'String', is_numeric($request['membersCount'] ?? null) ? 'Number' : 'Text');
                $xml .= $this->cell((string) ($request['womenRate'] ?? ''), is_numeric($request['womenRate'] ?? null) ? 'Number' : 'String', is_numeric($request['womenRate'] ?? null) ? 'Number' : 'Text');
                $xml .= $this->cell((string) ($payload['onssaApproval'] ?? ''), 'String');
                $xml .= $this->cell((string) ($payload['benefitedEquipment'] ?? ''), 'String');
                $xml .= $this->cell((string) ($payload['equipmentNeeds'] ?? ''), 'String');
                $xml .= $this->cell((string) ($payload['organism'] ?? ''), 'String');
                $xml .= $this->cell($contact, 'String');
                $xml .= $this->cell($coordinates, 'String');
                $xml .= $this->cell($this->statusLabel((string) ($request['status'] ?? '')), 'String');
                $xml .= $this->cell((string) ($payload['reference'] ?? ''), 'String');
                $xml .= '</Row>' . "\n";
            }

            $xml .= '</Table></Worksheet>' . "\n";
        }

        return $xml . '</Workbook>';
    }

    public function exportCsv(?int $requestId = null): ?string
    {
        $requests = $requestId === null
            ? $this->requests->exportRows()
            : array_filter([$this->requests->find($requestId)]);

        if ($requestId !== null && $requests === []) {
            return null;
        }

        $handle = fopen('php://temp', 'r+');
        if ($handle === false) {
            return null;
        }

        $headers = [
            'Province',
            'Commune Rurale',
            'Adresse',
            'Nom de la Coopérative/GIE',
            'Date de création',
            "Domaine d'activité",
            'Nombre des Adhérents',
            'Taux de femmes adhérentes',
            'Agrément ONSSA',
            "L'OP a déjà bénéficié du matériels / aménagement",
            'Besoin en matériels et aménagement des locaux',
            'ORGANISME',
            'Président - Nom et prénom',
            'Président - Coordonnées',
            'Statut du dossier',
            'Référence',
        ];

        fwrite($handle, "sep=,\r\n");
        fputcsv($handle, $headers, ',');

        foreach ($requests as $request) {
            $payload = is_array($request['payload'] ?? null) ? $request['payload'] : [];
            $phone = trim((string) ($payload['phone'] ?? ''));
            $email = trim((string) ($payload['email'] ?? ''));
            $coordinates = trim($phone . ($phone !== '' && $email !== '' ? ' / ' : '') . $email);
            $creationDate = trim((string) ($payload['creationDate'] ?? ''));
            if ($creationDate === '') {
                $creationDate = $request['submittedAt'] ? substr((string) $request['submittedAt'], 0, 10) : '';
            }

            fputcsv($handle, [
                $payload['province'] ?? '',
                $payload['communeRurale'] ?? '',
                $request['address'] ?? $payload['address'] ?? '',
                $request['cooperativeName'] ?? '',
                $creationDate,
                $payload['categoryName'] ?? $request['description'] ?? '',
                $request['membersCount'] ?? '',
                $request['womenRate'] ?? '',
                $payload['onssaApproval'] ?? '',
                $payload['benefitedEquipment'] ?? '',
                $payload['equipmentNeeds'] ?? '',
                $payload['organism'] ?? '',
                $payload['contactName'] ?? $payload['fullName'] ?? '',
                $coordinates,
                $this->statusLabel((string) ($request['status'] ?? '')),
                $payload['reference'] ?? '',
            ], ',');
        }

        rewind($handle);
        $content = stream_get_contents($handle);
        fclose($handle);

        return $content === false ? null : $this->encodeCsvForExcel($content);
    }

    /** @return array<int, array<string, mixed>> */
    public function forUser(int $userId, string $email): array
    {
        try {
            return $this->requests->forUser($userId, $email);
        } catch (Throwable) {
            return [];
        }
    }

    public function find(int $id): ?array
    {
        try {
            return $this->requests->find($id);
        } catch (Throwable) {
            return null;
        }
    }

    /** @param array<string, mixed> $user */
    public function canAccess(int $id, array $user): bool
    {
        if (($user['role'] ?? null) === 'admin') {
            return true;
        }

        return $this->requests->belongsToUser($id, (int) $user['id'], (string) $user['email']);
    }

    /** @param array<string, mixed> $payload */
    public function updateDetails(int $id, array $payload): array
    {
        $errors = $this->validate($payload);

        if ($errors !== []) {
            return ['ok' => false, 'errors' => $errors];
        }

        try {
            $request = $this->requests->updateDetails($id, $this->normalize($payload));

            if ($request === null) {
                return ['ok' => false, 'errors' => ['request' => ['Demande introuvable.']]];
            }

            return ['ok' => true, 'data' => $request];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['request' => ['Impossible de mettre à jour la demande pour le moment.']]];
        }
    }

    /** @param array<string, mixed> $payload */
    /** @param array<string, mixed> $actor */
    public function updateStatus(int $id, array $payload, array $actor): array
    {
        $status = (string) ($payload['status'] ?? '');
        $note = trim((string) ($payload['note'] ?? ''));
        $allowed = ['submitted', 'under_review', 'documents_missing', 'awaiting_correction', 'approved', 'rejected'];

        if (!in_array($status, $allowed, true)) {
            return ['ok' => false, 'errors' => ['status' => ['Statut invalide.']]];
        }

        try {
            $before = $this->requests->find($id);
            $request = $this->requests->updateStatus($id, $status);

            if ($request === null) {
                return ['ok' => false, 'errors' => ['request' => ['Demande introuvable.']]];
            }

            $this->activity->create([
                'requestId' => $id,
                'userId' => (int) $actor['id'],
                'action' => 'status_changed',
                'field' => 'status',
                'oldValue' => $before['status'] ?? null,
                'newValue' => $status,
                'note' => $note,
            ]);

            return ['ok' => true, 'data' => $request];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['request' => ['Impossible de mettre à jour le statut pour le moment.']]];
        }
    }

    /** @return array<int, array<string, mixed>> */
    public function activity(int $id): array
    {
        try {
            return $this->activity->forRequest($id);
        } catch (Throwable) {
            return [];
        }
    }

    /** @return array<int, array<string, mixed>> */
    public function notifications(int $adminId): array
    {
        try {
            return $this->activity->latestForAdmin($adminId);
        } catch (Throwable) {
            return [];
        }
    }

    public function markNotificationRead(int $notificationId, int $adminId): array
    {
        try {
            $this->activity->markRead($notificationId, $adminId);
            return ['ok' => true, 'data' => ['id' => $notificationId]];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['notification' => ['Impossible de marquer cette notification comme lue.']]];
        }
    }

    public function markAllNotificationsRead(int $adminId): array
    {
        try {
            $this->activity->markAllRead($adminId);
            return ['ok' => true, 'data' => ['read' => true]];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['notification' => ['Impossible de marquer les notifications comme lues.']]];
        }
    }

    /** @return array<int, array<string, mixed>> */
    public function cooperativeNotifications(int $userId, string $email): array
    {
        try {
            return $this->activity->latestForCooperative($userId, $email);
        } catch (Throwable) {
            return [];
        }
    }

    public function markCooperativeNotificationRead(int $notificationId, int $userId, string $email): array
    {
        try {
            if (!$this->activity->cooperativeNotificationExists($notificationId, $userId, $email)) {
                return ['ok' => false, 'errors' => ['notification' => ['Notification introuvable.']]];
            }

            $this->activity->markRead($notificationId, $userId);
            return ['ok' => true, 'data' => ['id' => $notificationId]];
        } catch (Throwable) {
            return ['ok' => false, 'errors' => ['notification' => ['Impossible de marquer cette notification comme lue.']]];
        }
    }

    public function markAllCooperativeNotificationsRead(int $userId, string $email): array
    {
        try {
            $this->activity->markAllReadForCooperative($userId, $email);
            return ['ok' => true, 'data' => ['read' => true]];
        } catch (Throwable) {
            return ['ok' => false, 'errors' => ['notification' => ['Impossible de marquer les notifications comme lues.']]];
        }
    }

    /** @param array<string, mixed> $user */
    public function delete(int $id, array $user): array
    {
        try {
            $role = (string) ($user['role'] ?? '');
            $isAdmin = $role === 'admin';
            $isOwner = $this->requests->belongsToUser($id, (int) $user['id'], (string) $user['email']);

            if (!$isAdmin && !$isOwner) {
                return ['ok' => false, 'status' => 403, 'errors' => ['auth' => ['Vous ne pouvez supprimer que vos propres demandes.']]];
            }

            if (!$this->requests->delete($id)) {
                return ['ok' => false, 'status' => 404, 'errors' => ['request' => ['Demande introuvable.']]];
            }

            return ['ok' => true, 'data' => ['id' => $id]];
        } catch (Throwable $exception) {
            return ['ok' => false, 'status' => 422, 'errors' => ['request' => ['Impossible de supprimer la demande pour le moment.']]];
        }
    }

    /** @param array<string, mixed> $payload @return array<string, array<int, string>> */
    private function validate(array $payload): array
    {
        $errors = [];

        foreach (['cooperativeName', 'categoryName', 'region', 'province', 'address', 'contactName', 'phone'] as $field) {
            if (trim((string) ($payload[$field] ?? '')) === '') {
                $errors[$field][] = 'Ce champ est obligatoire.';
            }
        }

        $membersCount = (int) ($payload['membersCount'] ?? 0);
        if ($membersCount < 5) {
            $errors['membersCount'][] = 'Une coopérative doit avoir au moins 5 membres.';
        }

        $womenRate = (float) ($payload['womenRate'] ?? -1);
        if ($womenRate < 0 || $womenRate > 100) {
            $errors['womenRate'][] = 'Le taux doit être entre 0 et 100.';
        }

        $phone = trim((string) ($payload['phone'] ?? ''));
        $phoneDigits = preg_replace('/\D+/', '', $phone) ?? '';
        if ($phone !== '' && (strlen($phoneDigits) < 9 || strlen($phoneDigits) > 15)) {
            $errors['phone'][] = 'Veuillez saisir un numéro de téléphone valide.';
        }

        $email = trim((string) ($payload['email'] ?? ''));
        if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            $errors['email'][] = 'Veuillez saisir une adresse email valide.';
        }

        return $errors;
    }

    /** @param array<string, mixed> $payload @return array<string, mixed> */
    private function normalize(array $payload): array
    {
        return [
            'cooperativeName' => trim((string) $payload['cooperativeName']),
            'categoryName' => trim((string) $payload['categoryName']),
            'region' => trim((string) $payload['region']),
            'province' => trim((string) $payload['province']),
            'communeRurale' => trim((string) ($payload['communeRurale'] ?? '')),
            'creationDate' => trim((string) ($payload['creationDate'] ?? '')),
            'address' => trim((string) $payload['address']),
            'membersCount' => (int) $payload['membersCount'],
            'womenRate' => (float) $payload['womenRate'],
            'onssaApproval' => trim((string) ($payload['onssaApproval'] ?? '')),
            'benefitedEquipment' => trim((string) ($payload['benefitedEquipment'] ?? '')),
            'equipmentNeeds' => trim((string) ($payload['equipmentNeeds'] ?? '')),
            'organism' => trim((string) ($payload['organism'] ?? '')),
            'activityDescription' => trim((string) ($payload['activityDescription'] ?? '')),
            'contactName' => trim((string) $payload['contactName']),
            'phone' => trim((string) $payload['phone']),
            'email' => trim((string) ($payload['email'] ?? '')),
            'documentsReady' => $payload['documentsReady'] ?? [],
        ];
    }

    /** @param array<string, mixed> $request */
    private function exportRow(array $request): array
    {
        $payload = is_array($request['payload'] ?? null) ? $request['payload'] : [];
        $contact = trim((string) ($payload['contactName'] ?? $payload['fullName'] ?? ''));
        $phone = trim((string) ($payload['phone'] ?? ''));
        $email = trim((string) ($payload['email'] ?? ''));
        $coordinates = trim($phone . ($phone !== '' && $email !== '' ? ' / ' : '') . $email);
        $creationDate = trim((string) ($payload['creationDate'] ?? ''));
        if ($creationDate === '') {
            $creationDate = $request['submittedAt'] ? substr((string) $request['submittedAt'], 0, 10) : '';
        }

        return [
            $payload['province'] ?? '',
            $payload['communeRurale'] ?? '',
            $request['address'] ?? $payload['address'] ?? '',
            $request['cooperativeName'] ?? '',
            $creationDate,
            $payload['categoryName'] ?? $request['description'] ?? '',
            is_numeric($request['membersCount'] ?? null) ? (int) $request['membersCount'] : '',
            is_numeric($request['womenRate'] ?? null) ? (int) $request['womenRate'] : '',
            $payload['onssaApproval'] ?? '',
            $payload['benefitedEquipment'] ?? '',
            $payload['equipmentNeeds'] ?? '',
            $payload['organism'] ?? '',
            $contact,
            $coordinates,
            $this->statusLabel((string) ($request['status'] ?? '')),
            $payload['reference'] ?? '',
        ];
    }

    /** @param array<string, array<int, array<int, mixed>>> $sheets @param array<int, array<string, mixed>> $requests */
    private function xlsx(array $sheets, array $requests): string
    {
        $headers = [
            'Province',
            'Commune Rurale',
            'Adresse',
            'Nom de la Coopérative/GIE',
            'Date de création',
            "Domaine d'activité",
            'Nombre des Adhérents',
            'Taux de femmes adhérentes',
            'Agrément ONSSA',
            "L'OP a déjà bénéficié du matériels / aménagement",
            'Besoin en matériels et aménagement des locaux',
            'ORGANISME',
            'Président - Nom et prénom',
            'Président - Coordonnées',
            'Statut du dossier',
            'Référence',
        ];
        $widths = [14, 18, 26, 28, 15, 20, 14, 15, 15, 24, 26, 16, 22, 28, 18, 18];
        $sheetNames = array_merge(['Synthèse'], array_keys($sheets));
        $files = [
            '[Content_Types].xml' => $this->xlsxContentTypes(count($sheetNames)),
            '_rels/.rels' => '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
            'xl/workbook.xml' => $this->xlsxWorkbook($sheetNames),
            'xl/_rels/workbook.xml.rels' => $this->xlsxWorkbookRels(count($sheetNames)),
            'xl/styles.xml' => $this->xlsxStyles(),
            'xl/worksheets/sheet1.xml' => $this->xlsxSummaryWorksheet($requests),
        ];

        $index = 2;
        foreach ($sheets as $rows) {
            $files['xl/worksheets/sheet' . $index . '.xml'] = $this->xlsxWorksheet($headers, $rows, $widths);
            $index++;
        }

        return $this->zipStore($files);
    }

    private function xlsxContentTypes(int $sheetCount): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">';
        $xml .= '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>';
        $xml .= '<Default Extension="xml" ContentType="application/xml"/>';
        $xml .= '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>';
        $xml .= '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>';
        for ($i = 1; $i <= $sheetCount; $i++) {
            $xml .= '<Override PartName="/xl/worksheets/sheet' . $i . '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
        }

        return $xml . '</Types>';
    }

    /** @param array<int, string> $sheetNames */
    private function xlsxWorkbook(array $sheetNames): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>';
        foreach (array_values($sheetNames) as $index => $name) {
            $sheetId = $index + 1;
            $xml .= '<sheet name="' . $this->xml($this->sheetName($name)) . '" sheetId="' . $sheetId . '" r:id="rId' . $sheetId . '"/>';
        }

        return $xml . '</sheets></workbook>';
    }

    private function xlsxWorkbookRels(int $sheetCount): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
        for ($i = 1; $i <= $sheetCount; $i++) {
            $xml .= '<Relationship Id="rId' . $i . '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' . $i . '.xml"/>';
        }
        $xml .= '<Relationship Id="rId' . ($sheetCount + 1) . '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>';

        return $xml . '</Relationships>';
    }

    private function xlsxStyles(): string
    {
        return '<?xml version="1.0" encoding="UTF-8"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="2"><font><sz val="11"/><name val="Aptos"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Aptos"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F4A3F"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFD9E3DD"/></left><right style="thin"><color rgb="FFD9E3DD"/></right><top style="thin"><color rgb="FFD9E3DD"/></top><bottom style="thin"><color rgb="FFD9E3DD"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top" wrapText="1"/></xf></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>';
    }

    /** @param array<int, string> $headers @param array<int, array<int, mixed>> $rows @param array<int, int> $widths */
    private function xlsxWorksheet(array $headers, array $rows, array $widths): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>';
        foreach ($widths as $index => $width) {
            $column = $index + 1;
            $xml .= '<col min="' . $column . '" max="' . $column . '" width="' . $width . '" customWidth="1"/>';
        }
        $xml .= '</cols><sheetData><row r="1" ht="34" customHeight="1">';
        foreach ($headers as $index => $header) {
            $xml .= $this->xlsxCell($this->columnName($index + 1) . '1', $header, 1);
        }
        $xml .= '</row>';

        foreach (array_values($rows) as $rowIndex => $row) {
            $excelRow = $rowIndex + 2;
            $xml .= '<row r="' . $excelRow . '" ht="48" customHeight="1">';
            foreach ($row as $columnIndex => $value) {
                $style = is_int($value) || is_float($value) ? 2 : 0;
                $xml .= $this->xlsxCell($this->columnName($columnIndex + 1) . $excelRow, $value, $style);
            }
            $xml .= '</row>';
        }

        return $xml . '</sheetData><autoFilter ref="A1:P1"/></worksheet>';
    }

    /** @param array<int, array<string, mixed>> $requests */
    private function xlsxSummaryWorksheet(array $requests): string
    {
        $total = count($requests);
        $members = array_sum(array_map(static fn (array $request): int => (int) ($request['membersCount'] ?? 0), $requests));
        $approved = count(array_filter($requests, static fn (array $request): bool => ($request['status'] ?? '') === 'approved'));
        $pending = count(array_filter($requests, static fn (array $request): bool => in_array((string) ($request['status'] ?? ''), ['submitted', 'under_review'], true)));
        $toCorrect = count(array_filter($requests, static fn (array $request): bool => in_array((string) ($request['status'] ?? ''), ['documents_missing', 'awaiting_correction'], true)));
        $womenAverage = $total > 0 ? (int) round(array_sum(array_map(static fn (array $request): float => (float) ($request['womenRate'] ?? 0), $requests)) / $total) : 0;

        $statusRows = [];
        $provinceRows = [];
        $sectorRows = [];
        foreach ($requests as $request) {
            $payload = is_array($request['payload'] ?? null) ? $request['payload'] : [];
            $status = $this->statusLabel((string) ($request['status'] ?? ''));
            $province = trim((string) ($payload['province'] ?? 'Non classées')) ?: 'Non classées';
            $sector = trim((string) ($payload['categoryName'] ?? $request['description'] ?? 'Non classé')) ?: 'Non classé';
            $statusRows[$status] = ($statusRows[$status] ?? 0) + 1;
            $provinceRows[$province] = ($provinceRows[$province] ?? 0) + 1;
            $sectorRows[$sector] = ($sectorRows[$sector] ?? 0) + 1;
        }
        arsort($statusRows);
        arsort($provinceRows);
        arsort($sectorRows);

        $rows = [
            ['A1', 'Export des coopératives', 1],
            ['A2', 'Vue synthétique générée depuis la plateforme Taâwoun', 0],
            ['A4', 'Indicateur', 1], ['B4', 'Valeur', 1],
            ['A5', 'Demandes reçues', 0], ['B5', $total, 2],
            ['A6', 'Demandes approuvées', 0], ['B6', $approved, 2],
            ['A7', 'Demandes en attente', 0], ['B7', $pending, 2],
            ['A8', 'Dossiers à corriger', 0], ['B8', $toCorrect, 2],
            ['A9', 'Membres déclarés', 0], ['B9', $members, 2],
            ['A10', 'Taux femmes moyen', 0], ['B10', $womenAverage . '%', 2],
        ];

        $rowNumber = 12;
        $rows[] = ['A' . $rowNumber, 'Répartition par statut', 1];
        $rows[] = ['B' . $rowNumber, 'Nombre', 1];
        foreach ($statusRows as $label => $count) {
            $rowNumber++;
            $rows[] = ['A' . $rowNumber, $label, 0];
            $rows[] = ['B' . $rowNumber, $count, 2];
        }

        $rowNumber = 12;
        $rows[] = ['D' . $rowNumber, 'Répartition par province', 1];
        $rows[] = ['E' . $rowNumber, 'Nombre', 1];
        foreach ($provinceRows as $label => $count) {
            $rowNumber++;
            $rows[] = ['D' . $rowNumber, $label, 0];
            $rows[] = ['E' . $rowNumber, $count, 2];
        }

        $rowNumber = 12;
        $rows[] = ['G' . $rowNumber, 'Répartition par secteur', 1];
        $rows[] = ['H' . $rowNumber, 'Nombre', 1];
        foreach ($sectorRows as $label => $count) {
            $rowNumber++;
            $rows[] = ['G' . $rowNumber, $label, 0];
            $rows[] = ['H' . $rowNumber, $count, 2];
        }

        $xml = '<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>';
        foreach ([28, 16, 5, 28, 16, 5, 30, 16] as $index => $width) {
            $column = $index + 1;
            $xml .= '<col min="' . $column . '" max="' . $column . '" width="' . $width . '" customWidth="1"/>';
        }
        $xml .= '</cols><sheetData>';
        $grouped = [];
        foreach ($rows as [$reference, $value, $style]) {
            $line = (int) preg_replace('/\D+/', '', $reference);
            $grouped[$line][] = [$reference, $value, $style];
        }
        ksort($grouped);
        foreach ($grouped as $line => $cells) {
            $xml .= '<row r="' . $line . '" ht="' . ($line === 1 ? 30 : 24) . '" customHeight="1">';
            foreach ($cells as [$reference, $value, $style]) {
                $xml .= $this->xlsxCell((string) $reference, $value, (int) $style);
            }
            $xml .= '</row>';
        }

        return $xml . '</sheetData></worksheet>';
    }

    private function xlsxCell(string $reference, mixed $value, int $style = 0): string
    {
        if (is_int($value) || is_float($value)) {
            return '<c r="' . $reference . '" s="' . $style . '"><v>' . $value . '</v></c>';
        }

        return '<c r="' . $reference . '" s="' . $style . '" t="inlineStr"><is><t xml:space="preserve">' . $this->xml((string) $value) . '</t></is></c>';
    }

    private function columnName(int $number): string
    {
        $name = '';
        while ($number > 0) {
            $number--;
            $name = chr(65 + ($number % 26)) . $name;
            $number = intdiv($number, 26);
        }

        return $name;
    }

    /** @param array<string, string> $files */
    private function zipStore(array $files): string
    {
        $local = '';
        $central = '';
        $offset = 0;
        $time = 0;
        $date = 33;

        foreach ($files as $name => $data) {
            $crc = crc32($data);
            $size = strlen($data);
            $nameLength = strlen($name);
            $localHeader = pack('VvvvvvVVVvv', 0x04034b50, 20, 0, 0, $time, $date, $crc, $size, $size, $nameLength, 0) . $name;
            $central .= pack('VvvvvvvVVVvvvvvVV', 0x02014b50, 20, 20, 0, 0, $time, $date, $crc, $size, $size, $nameLength, 0, 0, 0, 0, 0, $offset) . $name;
            $local .= $localHeader . $data;
            $offset += strlen($localHeader) + $size;
        }

        return $local . $central . pack('VvvvvVVv', 0x06054b50, 0, 0, count($files), count($files), strlen($central), strlen($local), 0);
    }

    private function sheetName(string $name): string
    {
        $clean = preg_replace('/[\\\\\\/\\?\\*\\[\\]\\:]/', ' ', $name) ?: 'Cooperatives';
        $clean = trim($clean) ?: 'Cooperatives';

        return function_exists('mb_substr') ? mb_substr($clean, 0, 31) : substr($clean, 0, 31);
    }

    private function cell(string $value, string $type = 'String', string $style = 'Text'): string
    {
        return '<Cell ss:StyleID="' . $style . '"><Data ss:Type="' . $type . '">' . $this->xml($value) . '</Data></Cell>';
    }

    private function xml(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_XML1, 'UTF-8');
    }

    private function statusLabel(string $status): string
    {
        return [
            'submitted' => 'Déposée',
            'under_review' => 'En cours de vérification',
            'documents_missing' => 'Documents incomplets',
            'awaiting_correction' => 'En attente de correction',
            'approved' => 'Approuvée',
            'rejected' => 'Rejetée',
        ][$status] ?? $status;
    }

    private function encodeCsvForExcel(string $content): string
    {
        if (function_exists('mb_convert_encoding')) {
            return mb_convert_encoding($content, 'Windows-1252', 'UTF-8');
        }

        if (function_exists('iconv')) {
            $converted = iconv('UTF-8', 'Windows-1252//TRANSLIT//IGNORE', $content);
            if ($converted !== false) {
                return $converted;
            }
        }

        return $content;
    }
}
