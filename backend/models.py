from enum import Enum
from typing import Optional, List
from pydantic import BaseModel


class JobStatus(str, Enum):
    QUEUED = "queued"
    PROCESSING = "processing"
    COMPLETE = "complete"
    FAILED = "failed"


class ProcessingJob(BaseModel):
    job_id: str
    filename: str
    upload_path: str
    num_clips: int = 3
    clip_duration: int = 60
    status: JobStatus = JobStatus.QUEUED
    created_at: str = ""
    progress: int = 0        # 0–100
    stage: str = "Queued"    # Human-readable current step
    clips: List[dict] = []
    transcript: Optional[str] = None
    error: Optional[str] = None
