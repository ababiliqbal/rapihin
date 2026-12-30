from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import sys

from sqlalchemy import func, select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models import (
    Category,
    Task,
    TaskLog,
    TaskLogAction,
    TaskPriority,
    TaskStatus,
    User,
)

DEMO_NAME = "Iqbal Demo"
DEMO_EMAIL = "demo@rapihin.app"
DEMO_PASSWORD = "DemoRapihin123!"

CATEGORY_NAMES = (
    "Pekerjaan",
    "Kuliah",
    "Proyek",
    "Pribadi",
)


@dataclass(frozen=True)
class SeedTaskSpec:
    title: str
    description: str
    status: TaskStatus
    priority: TaskPriority
    category_name: str | None
    due_offset: timedelta | None
    created_days_ago: int


def build_seed_tasks() -> list[SeedTaskSpec]:
    return [
        # 2 Tugas Overdue (tenggat 1-2 hari lalu & belum DONE)
        SeedTaskSpec(
            title="Finalisasi laporan evaluasi sprint mingguan",
            description=(
                "Rekap capaian tim selama sprint terakhir, catat kendala teknis "
                "utama, dan kirim ringkasan ke mentor sebelum rapat evaluasi."
            ),
            status=TaskStatus.IN_PROGRESS,
            priority=TaskPriority.HIGH,
            category_name="Pekerjaan",
            due_offset=timedelta(days=-2, hours=-3),
            created_days_ago=6,
        ),
        SeedTaskSpec(
            title="Revisi bab 3 metodologi tugas akhir",
            description=(
                "Perbaiki diagram alur penelitian dan tambahkan penjelasan skema "
                "pengujian sesuai catatan revisi dosen pembimbing."
            ),
            status=TaskStatus.TODO,
            priority=TaskPriority.HIGH,
            category_name="Kuliah",
            due_offset=timedelta(days=-1, hours=-4),
            created_days_ago=5,
        ),
        # Tugas dengan tenggat mendatang
        SeedTaskSpec(
            title="Integrasi pagination server-side dan filter tugas",
            description=(
                "Pastikan parameter search, status, priority, category_id, dan "
                "sort_by bekerja sinkron dengan metadata halaman di dashboard."
            ),
            status=TaskStatus.IN_PROGRESS,
            priority=TaskPriority.HIGH,
            category_name="Proyek",
            due_offset=timedelta(days=1, hours=5),
            created_days_ago=4,
        ),
        SeedTaskSpec(
            title="Siapkan materi presentasi demo aplikasi",
            description=(
                "Susun alur demonstrasi fitur autentikasi, anti-IDOR, manajemen "
                "kategori, dan riwayat aktivitas tugas untuk sesi presentasi."
            ),
            status=TaskStatus.TODO,
            priority=TaskPriority.MEDIUM,
            category_name="Pekerjaan",
            due_offset=timedelta(days=2, hours=3),
            created_days_ago=3,
        ),
        SeedTaskSpec(
            title="Rangkum jurnal arsitektur sistem terdistribusi",
            description=(
                "Buat ringkasan 2 halaman mengenai strategi konsistensi data dan "
                "pola transaksi atomik untuk bahan diskusi kelas."
            ),
            status=TaskStatus.IN_PROGRESS,
            priority=TaskPriority.MEDIUM,
            category_name="Kuliah",
            due_offset=timedelta(days=3, hours=6),
            created_days_ago=4,
        ),
        SeedTaskSpec(
            title="Perpanjang langganan domain dan backup catatan",
            description=(
                "Cek masa berlaku domain personal, aktifkan auto-renew, dan "
                "arsipkan dokumen penting ke penyimpanan cadangan."
            ),
            status=TaskStatus.TODO,
            priority=TaskPriority.LOW,
            category_name=None,
            due_offset=timedelta(days=5, hours=2),
            created_days_ago=2,
        ),
        SeedTaskSpec(
            title="Uji keamanan anti-IDOR lintas akun pengguna",
            description=(
                "Lakukan pengujian manual dengan dua akun berbeda untuk memastikan "
                "akses kategori dan tugas antar pengguna sepenuhnya terisolasi."
            ),
            status=TaskStatus.IN_PROGRESS,
            priority=TaskPriority.HIGH,
            category_name="Proyek",
            due_offset=timedelta(days=6, hours=4),
            created_days_ago=3,
        ),
        # Tugas berstatus DONE
        SeedTaskSpec(
            title="Setup skema PostgreSQL dan migrasi Alembic",
            description=(
                "Definisikan tabel users, categories, tasks, dan task_logs lengkap "
                "dengan foreign key CASCADE/SET NULL serta indeks pencarian."
            ),
            status=TaskStatus.DONE,
            priority=TaskPriority.MEDIUM,
            category_name="Proyek",
            due_offset=timedelta(days=-3),
            created_days_ago=8,
        ),
        SeedTaskSpec(
            title="Review pull request modul autentikasi JWT",
            description=(
                "Periksa implementasi hashing Argon2id, validasi token Bearer, "
                "rate limiting slowapi, serta respons error validasi per-field."
            ),
            status=TaskStatus.DONE,
            priority=TaskPriority.MEDIUM,
            category_name="Pekerjaan",
            due_offset=timedelta(days=-1),
            created_days_ago=7,
        ),
        SeedTaskSpec(
            title="Jadwalkan pemeriksaan kesehatan rutin tahunan",
            description=(
                "Pilih jadwal kunjungan klinik akhir pekan ini dan siapkan catatan "
                "hasil pemeriksaan tahun sebelumnya."
            ),
            status=TaskStatus.DONE,
            priority=TaskPriority.LOW,
            category_name="Pribadi",
            due_offset=timedelta(days=2),
            created_days_ago=5,
        ),
        # 2 Tugas dengan due_date=None (salah satunya juga category_id=None)
        SeedTaskSpec(
            title="Rapikan struktur bookmark referensi belajar",
            description=(
                "Kelompokkan tautan dokumentasi FastAPI, SQLAlchemy, dan Next.js "
                "ke dalam folder agar mudah ditemukan saat dibutuhkan."
            ),
            status=TaskStatus.TODO,
            priority=TaskPriority.LOW,
            category_name=None,
            due_offset=None,
            created_days_ago=2,
        ),
        SeedTaskSpec(
            title="Susun daftar buku bacaan kuartal depan",
            description=(
                "Kumpulkan rekomendasi buku seputar desain perangkat lunak, "
                "produktivitas personal, dan rekayasa sistem."
            ),
            status=TaskStatus.DONE,
            priority=TaskPriority.LOW,
            category_name="Pribadi",
            due_offset=None,
            created_days_ago=6,
        ),
    ]


def seed_demo_data() -> int:
    db = SessionLocal()
    try:
        existing_user = db.execute(
            select(User).where(func.lower(User.email) == DEMO_EMAIL.lower())
        ).scalar_one_or_none()

        if existing_user is not None:
            print(
                f"[INFO] Data demo untuk '{DEMO_EMAIL}' sudah tersedia. "
                "Proses seeding dilewati tanpa duplikasi."
            )
            return 0

        now = datetime.now(timezone.utc)

        demo_user = User(
            name=DEMO_NAME,
            email=DEMO_EMAIL.lower(),
            password_hash=hash_password(DEMO_PASSWORD),
            created_at=now - timedelta(days=10),
        )
        db.add(demo_user)
        db.flush()

        category_map: dict[str, Category] = {}
        for idx, category_name in enumerate(CATEGORY_NAMES):
            category = Category(
                user_id=demo_user.id,
                name=category_name,
                created_at=now - timedelta(days=9, hours=-idx),
            )
            db.add(category)
            category_map[category_name] = category
        db.flush()

        task_specs = build_seed_tasks()
        created_tasks: list[tuple[Task, SeedTaskSpec, datetime]] = []

        for idx, spec in enumerate(task_specs):
            created_at = now - timedelta(days=spec.created_days_ago, minutes=idx * 15)
            due_date = now + spec.due_offset if spec.due_offset is not None else None
            category_id = (
                category_map[spec.category_name].id
                if spec.category_name is not None
                else None
            )

            if spec.status == TaskStatus.DONE:
                updated_at = created_at + timedelta(days=2)
            elif spec.status == TaskStatus.IN_PROGRESS:
                updated_at = created_at + timedelta(days=1)
            else:
                updated_at = created_at

            if updated_at > now:
                updated_at = now - timedelta(minutes=10)

            task = Task(
                user_id=demo_user.id,
                category_id=category_id,
                title=spec.title,
                description=spec.description,
                status=spec.status,
                priority=spec.priority,
                due_date=due_date,
                created_at=created_at,
                updated_at=updated_at,
            )
            db.add(task)
            created_tasks.append((task, spec, created_at))

        db.flush()

        total_logs = 0
        for task, spec, created_at in created_tasks:
            # Setiap tugas wajib memiliki log awal CREATED (dimulai dari TODO)
            db.add(
                TaskLog(
                    task_id=task.id,
                    action=TaskLogAction.CREATED.value,
                    old_status=None,
                    new_status=TaskStatus.TODO,
                    created_at=created_at,
                )
            )
            total_logs += 1

            if spec.status in (TaskStatus.IN_PROGRESS, TaskStatus.DONE):
                in_progress_at = min(
                    created_at + timedelta(hours=18),
                    now - timedelta(hours=4),
                )
                db.add(
                    TaskLog(
                        task_id=task.id,
                        action=TaskLogAction.STATUS_CHANGED.value,
                        old_status=TaskStatus.TODO,
                        new_status=TaskStatus.IN_PROGRESS,
                        created_at=in_progress_at,
                    )
                )
                total_logs += 1

                if spec.status == TaskStatus.DONE:
                    done_at = min(
                        in_progress_at + timedelta(hours=20),
                        now - timedelta(hours=1),
                    )
                    if done_at <= in_progress_at:
                        done_at = in_progress_at + timedelta(minutes=30)
                    db.add(
                        TaskLog(
                            task_id=task.id,
                            action=TaskLogAction.STATUS_CHANGED.value,
                            old_status=TaskStatus.IN_PROGRESS,
                            new_status=TaskStatus.DONE,
                            created_at=done_at,
                        )
                    )
                    total_logs += 1

        db.flush()
        db.commit()

        print(
            f"[OK] Seeding berhasil untuk '{DEMO_EMAIL}' ({DEMO_NAME}): "
            f"{len(category_map)} kategori, {len(created_tasks)} tugas, "
            f"dan {total_logs} riwayat aktivitas (task_logs)."
        )
        return 0
    except Exception as exc:
        db.rollback()
        print(f"[ERROR] Gagal menjalankan seeding: {exc}", file=sys.stderr)
        raise
    finally:
        db.close()


if __name__ == "__main__":
    raise SystemExit(seed_demo_data())
