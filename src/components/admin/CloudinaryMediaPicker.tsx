'use client';

import {
  Check,
  CloudUpload,
  ExternalLink,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import React, { useId, useState } from 'react';
import { ALLOWED_CLOUDINARY_FOLDERS } from '@/lib/cloudinary/cloudinary';
import { buildCloudinaryImageUrl } from '@/lib/cloudinary/url';
import type { MediaAssetDTO } from '@/types/portfolio';
import { Alert, AlertDescription } from './ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Field, FieldDescription, FieldLabel } from './ui/field';
import { Input } from './ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

export interface SignedUploadPayload {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
  publicId?: string;
  resourceType: 'image' | 'raw' | 'video';
  uploadUrl: string;
}

export async function uploadFileToCloudinaryAndRegister(options: {
  file: File;
  folder: string;
  altText?: string;
  onProgress?: (percent: number) => void;
}): Promise<MediaAssetDTO> {
  const { file, folder, altText = '', onProgress } = options;

  onProgress?.(10);

  // 1. Request server-side signature matching signedUploadRequestSchema
  const signRes = await fetch('/api/uploads/sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      folder,
      fileName: file.name,
      mimeType: file.type || 'image/jpeg',
      bytes: Math.max(1, file.size || 1),
    }),
  });

  const signJson = (await signRes.json()) as {
    ok?: boolean;
    error?: string;
    upload?: SignedUploadPayload;
  };

  if (!signRes.ok || !signJson.upload) {
    throw new Error(
      signJson.error ?? 'Failed to generate Cloudinary upload signature.'
    );
  }

  const { upload } = signJson;
  onProgress?.(35);

  // 2. Upload file directly to Cloudinary
  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', upload.apiKey);
  formData.append('timestamp', String(upload.timestamp));
  formData.append('signature', upload.signature);
  formData.append('folder', upload.folder);
  if (upload.publicId) {
    formData.append('public_id', upload.publicId);
  }

  const cloudRes = await fetch(upload.uploadUrl, {
    method: 'POST',
    body: formData,
  });

  const cloudJson = (await cloudRes.json()) as {
    public_id?: string;
    asset_id?: string;
    url?: string;
    secure_url?: string;
    resource_type?: 'image' | 'raw' | 'video';
    format?: string;
    width?: number;
    height?: number;
    bytes?: number;
    error?: { message?: string };
  };

  if (!cloudRes.ok || !cloudJson.public_id || !cloudJson.secure_url) {
    throw new Error(
      cloudJson.error?.message ?? 'Direct upload to Cloudinary failed.'
    );
  }

  onProgress?.(75);

  // 3. Register uploaded asset in MongoDB Media Library
  const registerRes = await fetch('/api/uploads/assets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      publicId: cloudJson.public_id,
      assetId: cloudJson.asset_id,
      url: cloudJson.url ?? cloudJson.secure_url,
      secureUrl: cloudJson.secure_url,
      folder: upload.folder,
      resourceType: cloudJson.resource_type ?? 'image',
      format: cloudJson.format ?? file.name.split('.').pop() ?? 'jpg',
      width: cloudJson.width ?? 0,
      height: cloudJson.height ?? 0,
      bytes: cloudJson.bytes ?? file.size ?? 0,
      altText: altText.trim() || file.name.replace(/\.[^.]+$/, ''),
    }),
  });

  const registerJson = (await registerRes.json()) as {
    ok?: boolean;
    error?: string;
    asset?: MediaAssetDTO;
  };

  if (!registerRes.ok || !registerJson.asset) {
    throw new Error(
      registerJson.error ?? 'Failed to save uploaded asset in Media Library.'
    );
  }

  onProgress?.(100);
  return registerJson.asset;
}

interface CloudinaryImageFieldProps {
  label: string;
  folder: (typeof ALLOWED_CLOUDINARY_FOLDERS)[number];
  imageUrl: string;
  publicId?: string;
  altText?: string;
  mediaAssets: MediaAssetDTO[];
  onSelectAsset: (selection: {
    url: string;
    publicId?: string;
    altText?: string;
  }) => void;
  onAssetRegistered?: (asset: MediaAssetDTO) => void;
  disabled?: boolean;
  allowClear?: boolean;
}

export function CloudinaryImageField({
  label,
  folder,
  imageUrl,
  publicId,
  altText,
  mediaAssets,
  onSelectAsset,
  onAssetRegistered,
  disabled = false,
  allowClear = false,
}: CloudinaryImageFieldProps) {
  const fileInputId = useId();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [librarySearch, setLibrarySearch] = useState('');

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(5);
    setUploadError(null);

    try {
      const asset = await uploadFileToCloudinaryAndRegister({
        file,
        folder,
        altText: altText || label,
        onProgress: setUploadProgress,
      });

      onAssetRegistered?.(asset);
      onSelectAsset({
        url: asset.secureUrl,
        publicId: asset.publicId,
        altText: asset.altText || altText,
      });
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : 'Image upload failed.'
      );
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const filteredAssets = mediaAssets.filter((asset) => {
    if (!librarySearch.trim()) return true;
    const q = librarySearch.trim().toLowerCase();
    return (
      asset.publicId.toLowerCase().includes(q) ||
      asset.altText.toLowerCase().includes(q) ||
      asset.folder.toLowerCase().includes(q) ||
      asset.format.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex min-w-0 flex-col gap-2.5 rounded-xl border border-border bg-background/40 p-3.5">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <FieldLabel htmlFor={fileInputId} className="text-xs font-semibold">
          {label}
        </FieldLabel>
        {publicId ? (
          <Badge
            variant="outline"
            className="max-w-full min-w-0 truncate font-mono text-[11px]"
            title={publicId}
          >
            <span className="truncate">{publicId}</span>
          </Badge>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary/40">
          {imageUrl ? (
            <img
              src={buildCloudinaryImageUrl(imageUrl, { width: 240 })}
              alt={altText || label}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 text-muted-foreground">
              <ImageIcon className="size-5 opacity-60" />
              <span className="text-[10px]">No image</span>
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <input
              id={fileInputId}
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={disabled || isUploading}
              onChange={handleFileChange}
              data-cloudinary-file-input={label}
            />
            <Button
              type="button"
              size="sm"
              variant="default"
              disabled={disabled || isUploading}
              asChild
            >
              <label htmlFor={fileInputId} className="cursor-pointer">
                {isUploading ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Uploading ({uploadProgress}%)
                  </>
                ) : (
                  <>
                    <CloudUpload />
                    {imageUrl ? 'Replace Image' : 'Upload Image'}
                  </>
                )}
              </label>
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled || isUploading}
              onClick={() => setIsLibraryOpen((prev) => !prev)}
            >
              <FolderOpen />
              {isLibraryOpen ? 'Close Library' : 'Select from Library'}
            </Button>

            {allowClear && imageUrl ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={disabled || isUploading}
                onClick={() =>
                  onSelectAsset({ url: '', publicId: undefined, altText: '' })
                }
              >
                <X />
                Clear
              </Button>
            ) : null}
          </div>

          {imageUrl ? (
            <p className="max-w-full min-w-0 break-all font-mono text-[11px] text-muted-foreground [overflow-wrap:anywhere]">
              {imageUrl}
            </p>
          ) : (
            <FieldDescription className="text-xs">
              Upload directly from your device to{' '}
              <code className="text-foreground">{folder}</code> or choose an
              existing asset from the Media Library.
            </FieldDescription>
          )}
        </div>
      </div>

      {uploadError ? (
        <Alert variant="destructive" className="py-2 text-xs">
          <AlertDescription>{uploadError}</AlertDescription>
        </Alert>
      ) : null}

      {isLibraryOpen ? (
        <div
          className="mt-2 min-w-0 rounded-xl border border-border bg-card p-3"
          data-media-library-picker
        >
          <div className="mb-3 flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-semibold text-foreground">
              Select Uploaded Asset ({filteredAssets.length})
            </span>
            <div className="relative min-w-0 w-full sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
              <Input
                value={librarySearch}
                onChange={(e) => setLibrarySearch(e.target.value)}
                placeholder="Search publicId, alt, folder..."
                className="h-8 w-full pl-8 text-xs"
              />
            </div>
          </div>

          {filteredAssets.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              No matching assets in library. Upload an image above to add one.
            </p>
          ) : (
            <div className="grid max-h-64 grid-cols-1 gap-2.5 overflow-y-auto min-[420px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
              {filteredAssets.map((asset) => {
                const isSelected =
                  asset.publicId === publicId || asset.secureUrl === imageUrl;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      onSelectAsset({
                        url: asset.secureUrl,
                        publicId: asset.publicId,
                        altText: asset.altText || altText,
                      });
                      setIsLibraryOpen(false);
                    }}
                    className={`group flex min-w-0 flex-col overflow-hidden rounded-lg border text-left transition-all ${
                      isSelected
                        ? 'border-primary ring-1 ring-primary'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-secondary/40">
                      <img
                        src={buildCloudinaryImageUrl(asset.secureUrl, {
                          width: 240,
                        })}
                        alt={asset.altText || asset.publicId}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                      {isSelected ? (
                        <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-3" />
                        </span>
                      ) : null}
                    </div>
                    <div className="min-w-0 p-2">
                      <p className="truncate font-mono text-[11px] font-medium text-foreground">
                        {asset.publicId}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {asset.format.toUpperCase()} • {asset.width}×
                        {asset.height}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

interface CloudinaryMediaLibraryPanelProps {
  mediaAssets: MediaAssetDTO[];
  onAssetsChange: (assets: MediaAssetDTO[]) => void;
  onRefreshPortfolio?: () => Promise<void>;
  onFeedback?: (feedback: { type: 'success' | 'error'; message: string }) => void;
}

export function CloudinaryMediaLibraryPanel({
  mediaAssets,
  onAssetsChange,
  onRefreshPortfolio,
  onFeedback,
}: CloudinaryMediaLibraryPanelProps) {
  const uploadInputId = useId();
  const folderSelectId = useId();
  const [selectedFolder, setSelectedFolder] = useState<string>(
    ALLOWED_CLOUDINARY_FOLDERS[0]
  );
  const [altTextInput, setAltTextInput] = useState('');
  const [folderFilter, setFolderFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isBusy, setIsBusy] = useState(false);

  const handleDirectUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(10);
    try {
      const created = await uploadFileToCloudinaryAndRegister({
        file,
        folder: selectedFolder,
        altText: altTextInput,
        onProgress: setUploadProgress,
      });

      onAssetsChange([
        created,
        ...mediaAssets.filter((item) => item.id !== created.id),
      ]);
      setAltTextInput('');
      onFeedback?.({
        type: 'success',
        message: `Uploaded "${created.publicId}" to Cloudinary and registered in Media Library.`,
      });
    } catch (error) {
      onFeedback?.({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Direct image upload failed.',
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleRefreshLibrary = async () => {
    setIsBusy(true);
    try {
      const params = new URLSearchParams();
      if (folderFilter !== 'all') {
        params.set('folder', folderFilter);
      }
      if (searchQuery.trim()) {
        params.set('search', searchQuery.trim());
      }
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await fetch(`/api/uploads/assets${query}`);
      const json = (await response.json()) as {
        assets?: MediaAssetDTO[];
        error?: string;
      };
      if (!response.ok || !json.assets) {
        throw new Error(json.error ?? 'Failed to load media library.');
      }
      onAssetsChange(json.assets);
      onFeedback?.({
        type: 'success',
        message: `Refreshed Cloudinary media library (${json.assets.length} asset${json.assets.length === 1 ? '' : 's'}).`,
      });
    } catch (error) {
      onFeedback?.({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to refresh media library.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteAsset = async (asset: MediaAssetDTO, force = false) => {
    setIsBusy(true);
    try {
      const response = await fetch('/api/uploads/assets', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publicId: asset.publicId,
          force,
        }),
      });
      const json = (await response.json()) as {
        error?: string;
        referencedBy?: string[];
        detachedReferences?: string[];
      };

      if (!response.ok) {
        throw new Error(json.error ?? 'Failed to delete Cloudinary asset.');
      }

      onAssetsChange(
        mediaAssets.filter((item) => item.publicId !== asset.publicId)
      );
      if (force && onRefreshPortfolio) {
        await onRefreshPortfolio();
      }
      onFeedback?.({
        type: 'success',
        message: force
          ? `Deleted "${asset.publicId}" from Cloudinary and detached ${json.detachedReferences?.length ?? 0} reference(s).`
          : `Deleted "${asset.publicId}" from Cloudinary and Media Library.`,
      });
    } catch (error) {
      onFeedback?.({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Asset deletion failed.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const visibleAssets = mediaAssets.filter((asset) => {
    if (folderFilter !== 'all' && asset.folder !== folderFilter) {
      return false;
    }
    if (!searchQuery.trim()) {
      return true;
    }
    const q = searchQuery.trim().toLowerCase();
    return (
      asset.publicId.toLowerCase().includes(q) ||
      asset.altText.toLowerCase().includes(q) ||
      asset.folder.toLowerCase().includes(q) ||
      asset.format.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {/* Direct Device Upload Card */}
      <div className="min-w-0 rounded-xl border border-border bg-background/40 p-4">
        <h3 className="mb-1 text-sm font-semibold text-foreground">
          Upload Image from Device
        </h3>
        <p className="mb-4 text-xs text-muted-foreground">
          Files are signed server-side, uploaded directly to Cloudinary, and
          indexed in MongoDB with full metadata.
        </p>

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field className="min-w-0 gap-1.5">
            <FieldLabel htmlFor={folderSelectId} className="text-xs">
              Target Cloudinary Folder
            </FieldLabel>
            <Select value={selectedFolder} onValueChange={setSelectedFolder}>
              <SelectTrigger id={folderSelectId}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ALLOWED_CLOUDINARY_FOLDERS.map((folder) => (
                  <SelectItem key={folder} value={folder}>
                    {folder}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field className="min-w-0 gap-1.5">
            <FieldLabel htmlFor={`${uploadInputId}-alt`} className="text-xs">
              Default Alt Text (optional)
            </FieldLabel>
            <Input
              id={`${uploadInputId}-alt`}
              value={altTextInput}
              onChange={(e) => setAltTextInput(e.target.value)}
              placeholder="Descriptive alt text..."
            />
          </Field>

          <div className="flex min-w-0 flex-col justify-end gap-1.5 sm:col-span-2 lg:col-span-1">
            <input
              id={uploadInputId}
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={isUploading || isBusy}
              onChange={handleDirectUpload}
              data-media-direct-upload-input
            />
            <Button
              type="button"
              disabled={isUploading || isBusy}
              asChild
              className="w-full"
            >
              <label htmlFor={uploadInputId} className="cursor-pointer">
                {isUploading ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Uploading ({uploadProgress}%)
                  </>
                ) : (
                  <>
                    <CloudUpload />
                    Choose Image &amp; Upload
                  </>
                )}
              </label>
            </Button>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by publicId, alt text, format..."
              className="w-full pl-9"
              aria-label="Search media library"
            />
          </div>

          <Select value={folderFilter} onValueChange={setFolderFilter}>
            <SelectTrigger
              className="w-full shrink-0 sm:w-52 lg:w-60"
              aria-label="Filter Folder"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Folders</SelectItem>
              {ALLOWED_CLOUDINARY_FOLDERS.map((folder) => (
                <SelectItem key={folder} value={folder}>
                  {folder}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isBusy}
              onClick={handleRefreshLibrary}
              className="w-full shrink-0 sm:w-auto"
            >
              <RefreshCw />
              Refresh Library
            </Button>
          </TooltipTrigger>
          <TooltipContent>Reload media assets from MongoDB</TooltipContent>
        </Tooltip>
      </div>

      {/* Media Grid Gallery */}
      {visibleAssets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          No Cloudinary media assets match your filter.
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleAssets.map((asset) => {
            const refs = asset.referencedBy ?? [];
            const isReferenced = refs.length > 0;
            const sizeKb = Math.max(1, Math.round((asset.bytes || 0) / 1024));
            const createdDate = asset.createdAt
              ? new Date(asset.createdAt).toLocaleDateString()
              : '';

            return (
              <div
                key={asset.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-background/40 transition-colors hover:border-primary/30"
              >
                <div className="relative aspect-video w-full overflow-hidden border-b border-border bg-secondary/40">
                  <img
                    src={buildCloudinaryImageUrl(asset.secureUrl, {
                      width: 480,
                    })}
                    alt={asset.altText || asset.publicId}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute right-2 top-2 flex max-w-[calc(100%-1rem)] flex-wrap justify-end gap-1.5">
                    <Badge variant="secondary" className="uppercase">
                      {asset.format}
                    </Badge>
                    <Badge variant={isReferenced ? 'default' : 'outline'}>
                      {isReferenced
                        ? `In Use (${refs.length})`
                        : 'Unused'}
                    </Badge>
                  </div>
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-3.5">
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <p
                      className="truncate font-mono text-xs font-semibold text-foreground"
                      title={asset.publicId}
                    >
                      {asset.publicId}
                    </p>
                    <p className="break-words text-xs text-muted-foreground [overflow-wrap:anywhere]">
                      Folder:{' '}
                      <code className="text-foreground">{asset.folder}</code>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {asset.width}×{asset.height}px • {sizeKb} KB
                      {createdDate ? ` • ${createdDate}` : ''}
                    </p>
                    {asset.altText ? (
                      <p className="truncate text-xs text-muted-foreground">
                        Alt: {asset.altText}
                      </p>
                    ) : null}

                    {isReferenced ? (
                      <div className="pt-1">
                        <p className="break-words text-[11px] font-medium text-amber-300 [overflow-wrap:anywhere] [[data-theme=light]_&]:text-amber-800">
                          Referenced by: {refs.join(', ')}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <Button variant="outline" size="sm" asChild>
                      <a
                        href={asset.secureUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink />
                        Open
                      </a>
                    </Button>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={isBusy}
                        >
                          <Trash2 />
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Delete &ldquo;{asset.publicId}&rdquo; from
                            Cloudinary?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            {isReferenced
                              ? `Warning: This image is currently referenced by ${refs.join(', ')}. Deleting it will permanently destroy the asset on Cloudinary and detach its reference from those items.`
                              : 'This will permanently delete the image from Cloudinary and remove its record from the database. This action cannot be undone.'}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() =>
                              handleDeleteAsset(asset, isReferenced)
                            }
                          >
                            {isReferenced
                              ? 'Force Delete & Detach'
                              : 'Delete from Cloudinary'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
