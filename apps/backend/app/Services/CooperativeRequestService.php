<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\CooperativeRequestRepository;
use Throwable;

final class CooperativeRequestService
{
    public function __construct(private readonly CooperativeRequestRepository $requests = new CooperativeRequestRepository()) {}

    /** @param array<string, mixed> $payload */
    public function submit(array $payload): array
    {
        $errors = $this->validate($payload);

        if ($errors !== []) {
            return ['ok' => false, 'errors' => $errors];
        }

        try {
            return ['ok' => true, 'data' => $this->requests->create($this->normalize($payload))];
        } catch (Throwable $exception) {
            return [
                'ok' => false,
                'errors' => ['database' => ['Impossible d’enregistrer la demande : ' . $exception->getMessage()]],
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

    public function find(int $id): ?array
    {
        try {
            return $this->requests->find($id);
        } catch (Throwable) {
            return null;
        }
    }

    /** @param array<string, mixed> $payload */
    public function updateStatus(int $id, array $payload): array
    {
        $status = (string) ($payload['status'] ?? '');
        $allowed = ['submitted', 'under_review', 'approved', 'rejected'];

        if (!in_array($status, $allowed, true)) {
            return ['ok' => false, 'errors' => ['status' => ['Statut invalide.']]];
        }

        try {
            $request = $this->requests->updateStatus($id, $status);

            if ($request === null) {
                return ['ok' => false, 'errors' => ['request' => ['Demande introuvable.']]];
            }

            return ['ok' => true, 'data' => $request];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['database' => [$exception->getMessage()]]];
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
            'address' => trim((string) $payload['address']),
            'membersCount' => (int) $payload['membersCount'],
            'womenRate' => (float) $payload['womenRate'],
            'activityDescription' => trim((string) ($payload['activityDescription'] ?? '')),
            'contactName' => trim((string) $payload['contactName']),
            'phone' => trim((string) $payload['phone']),
            'email' => trim((string) ($payload['email'] ?? '')),
            'documentsReady' => $payload['documentsReady'] ?? [],
        ];
    }
}
