import React, { useState, useRef } from 'react';
import type { FileUploadQuestion } from '@explorer02/cfm-survey-sdk';

type FileUploadScaleProps = {
  question: FileUploadQuestion;
  selectedValue?: any; // Expect File[] or serialized list of files
  onSelect: (value: any) => void;
};

// ── SUB-COMPONENT: Dropzone Area ───────────────────────────────────────────
type DropzoneProps = {
  uploadMessage: string;
  isDragActive: boolean;
  maxFileCount: number;
  fileSizeLimit: number;
  fileSizeLimitType: string;
  formattedFormats: string;
  supportedFileFormats: string[];
  onTriggerInput: () => void;
  onDrag: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
};

function FileUploadDropzone({
  uploadMessage,
  isDragActive,
  maxFileCount,
  fileSizeLimit,
  fileSizeLimitType,
  formattedFormats,
  supportedFileFormats,
  onTriggerInput,
  onDrag,
  onDrop
}: DropzoneProps) {
  return (
    <div
      className="cfm-dropzone"
      data-drag-active={isDragActive ? '' : undefined}
      onDragEnter={onDrag}
      onDragOver={onDrag}
      onDragLeave={onDrag}
      onDrop={onDrop}
      onClick={onTriggerInput}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 'var(--cfm-border-radius, 12px)',
        padding: 'var(--cfm-upload-padding, 40px 24px)',
        cursor: 'pointer',
        transition: 'all 0.2s ease-in-out',
        textAlign: 'center',
        boxSizing: 'border-box',
        borderWidth: '1px',
        borderStyle: 'var(--cfm-upload-border-style, dashed)',
        borderColor: 'var(--cfm-upload-border-color, #d1d5db)',
        background: 'var(--cfm-upload-fill, #f9fafb)',
      }}
    >
      <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--cfm-upload-icon-color, #9ca3af)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </div>

      <div
        style={{
          fontSize: '16px',
          fontWeight: 600,
          color: 'var(--cfm-text, #374151)',
          marginBottom: '8px',
        }}
        dangerouslySetInnerHTML={{ __html: uploadMessage }}
      />

      <div style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.5 }}>
        File limit: {maxFileCount}; File size limit: {fileSizeLimit}MB/{fileSizeLimitType === 'PER_FILE' ? 'file' : 'in total'}; 
        {formattedFormats && ` Supports: ${formattedFormats};`}
      </div>
    </div>
  );
}

// ── SUB-COMPONENT: Selected / Uploaded Files List ──────────────────────────
type FileListProps = {
  files: File[];
  onRemoveFile: (index: number) => void;
};

function UploadedFileList({ files, onRemoveFile }: FileListProps) {
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = 2;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {files.map((file, idx) => (
        <div
          key={`${file.name}-${idx}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 16px',
            backgroundColor: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <span style={{ fontSize: '14px', fontWeight: 500, color: '#374151', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {file.name}
              </span>
              <span style={{ fontSize: '12px', color: '#9ca3af' }}>
                {formatFileSize(file.size)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRemoveFile(idx)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: '#f3f4f6',
              border: 'none',
              color: '#6b7280',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fee2e2';
              e.currentTarget.style.color = '#ef4444';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#f3f4f6';
              e.currentTarget.style.color = '#6b7280';
            }}
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}

// ── ORCHESTRATOR COMPONENT: FileUploadScale ──────────────────────────────────
export function FileUploadScale({ question, selectedValue, onSelect }: FileUploadScaleProps) {
  const {
    uploadMessage = "Drag attachments here or browse",
    supportedFileFormats = [],
    maxFileCount = 1,
    fileSizeLimit = 10, // Default 10MB
    fileSizeLimitType = 'PER_FILE',
  } = question;

  const [isDragActive, setIsDragActive] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Safely extract currently selected files array
  const currentFiles: File[] = Array.isArray(selectedValue) ? selectedValue : [];

  const handleFiles = (files: FileList) => {
    setLocalError(null);
    const newFiles: File[] = Array.from(files);
    
    // 1. Check max file count
    if (currentFiles.length + newFiles.length > maxFileCount) {
      setLocalError(`You can only upload up to ${maxFileCount} file(s) in total.`);
      return;
    }

    // 2. Validate file types and sizes
    for (const file of newFiles) {
      const ext = file.name.split('.').pop()?.toUpperCase() || '';
      if (supportedFileFormats.length > 0 && !supportedFileFormats.includes(ext)) {
        setLocalError(`File type .${ext.toLowerCase()} is not supported.`);
        return;
      }

      if (fileSizeLimitType === 'PER_FILE') {
        if (file.size > fileSizeLimit * 1024 * 1024) {
          setLocalError(`File "${file.name}" exceeds the size limit of ${fileSizeLimit}MB per file.`);
          return;
        }
      }
    }

    if (fileSizeLimitType === 'IN_TOTAL') {
      const currentTotalSize = currentFiles.reduce((acc, f) => acc + f.size, 0);
      const newTotalSize = newFiles.reduce((acc, f) => acc + f.size, 0);
      if (currentTotalSize + newTotalSize > fileSizeLimit * 1024 * 1024) {
        setLocalError(`Total size of all files exceeds the limit of ${fileSizeLimit}MB.`);
        return;
      }
    }

    // Append new files
    const updatedFiles = [...currentFiles, ...newFiles];
    onSelect(updatedFiles);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const removeFile = (indexToRemove: number) => {
    const updatedFiles = currentFiles.filter((_, idx) => idx !== indexToRemove);
    onSelect(updatedFiles.length > 0 ? updatedFiles : undefined);
    setLocalError(null);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const formattedFormats = supportedFileFormats.join(', ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', boxSizing: 'border-box' }}>
      
      {/* Hidden native input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple={maxFileCount > 1}
        accept={supportedFileFormats.map((f) => `.${f.toLowerCase()}`).join(',')}
        style={{ display: 'none' }}
      />

      {/* Drag & Drop Box */}
      <FileUploadDropzone
        uploadMessage={uploadMessage}
        isDragActive={isDragActive}
        maxFileCount={maxFileCount}
        fileSizeLimit={fileSizeLimit}
        fileSizeLimitType={fileSizeLimitType}
        formattedFormats={formattedFormats}
        supportedFileFormats={supportedFileFormats}
        onTriggerInput={triggerFileInput}
        onDrag={handleDrag}
        onDrop={handleDrop}
      />

      {/* Local validation error if any */}
      {localError && (
        <div style={{
          backgroundColor: '#fee2e2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          padding: '12px 16px',
          color: '#b91c1c',
          fontSize: '14px',
          fontWeight: 500,
        }}>
          {localError}
        </div>
      )}

      {/* List of uploaded files */}
      {currentFiles.length > 0 && (
        <UploadedFileList
          files={currentFiles}
          onRemoveFile={removeFile}
        />
      )}
    </div>
  );
}
