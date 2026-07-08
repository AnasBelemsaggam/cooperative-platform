<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\RequestDocumentService;

final class RequestDocumentController extends Controller
{
    public function __construct(private readonly RequestDocumentService $service = new RequestDocumentService()) {}

    public function index(Request $request): Response
    {
        $result = $this->service->checklist((int) $request->param('id'));

        if ($result['ok'] === false) {
            return $this->json(['message' => 'Impossible de charger les documents.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['data' => $result['data']]);
    }

    public function update(Request $request): Response
    {
        $result = $this->service->updateStatus((int) $request->param('id'), $request->input());

        if ($result['ok'] === false) {
            return $this->json(['message' => 'Impossible de mettre à jour le document.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['data' => $result['data']]);
    }

    public function upload(Request $request): Response
    {
        $result = $this->service->upload(
            (int) $request->param('id'),
            (string) $request->input('documentType'),
            $request->file('file'),
        );

        if ($result['ok'] === false) {
            return $this->json(['message' => 'Impossible de téléverser le document.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['data' => $result['data']], 201);
    }

    public function download(Request $request): Response
    {
        $storedFile = $this->service->storedFile((int) $request->param('id'), (string) $request->param('documentType'));

        if ($storedFile === null) {
            return $this->json(['message' => 'Document introuvable.'], 404);
        }

        $absolutePath = dirname(__DIR__, 2) . '/' . $storedFile['filePath'];
        if (!is_file($absolutePath)) {
            return $this->json(['message' => 'Fichier introuvable sur le serveur.'], 404);
        }

        $extension = strtolower(pathinfo($absolutePath, PATHINFO_EXTENSION));
        $contentTypes = [
            'pdf' => 'application/pdf',
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png' => 'image/png',
        ];

        return Response::file(
            $absolutePath,
            basename($absolutePath),
            $contentTypes[$extension] ?? 'application/octet-stream',
        );
    }
}
