// Hace que cargo recompile cuando cambian las migraciones (sqlx::migrate! las embebe al compilar).
fn main() {
    println!("cargo:rerun-if-changed=migrations");
}
