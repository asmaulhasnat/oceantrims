# Deploy Ocean Trims on HestiaCP

This setup uses the Hestia user `oceantrims`, SSH access, Git, Node.js 22.12 or newer at `/usr/bin/node`, and PostgreSQL. The site uses port 3100 and the internal API uses port 3001. Adjust the files if your username, Node path, or site port differs.

## 1. Add the domain and database

Point DNS to the VPS. In Hestia, add `oceantrims.com`, enable Let's Encrypt and HTTPS redirection, and create a PostgreSQL database and user.

As the `oceantrims` user on the VPS, run these commands from a copy of this deployment folder. Replace the database placeholders in `shared/.env` with the full names shown in Hestia. URL-encode special characters in the database password.

```bash
site_dir=/home/oceantrims/web/oceantrims.com
mkdir -p "$site_dir/releases" "$site_dir/shared/images"
git init --bare "$site_dir/repo.git"
install -m 600 .env.example "$site_dir/shared/.env"
install -m 750 post-receive "$site_dir/repo.git/hooks/post-receive"
nano "$site_dir/shared/.env"
```

If moving an existing deployment, restore the database and populate `shared/images` with its uploads before the first push.

## 2. Install the service

```bash
sudo install -m 644 oceantrims.service /etc/systemd/system/oceantrims.service
sudo systemctl daemon-reload
sudo systemctl enable oceantrims.service
sudo visudo -f /etc/sudoers.d/oceantrims-deploy
```

Add this line in `visudo` so the Git hook can restart the service.

```sudoers
oceantrims ALL=(root) NOPASSWD: /usr/bin/systemctl restart oceantrims.service
```

## 3. Configure Hestia Nginx

On Hestia with Nginx and Apache, copy the active template pair in `/usr/local/hestia/data/templates/web/nginx/` to `oceantrims.tpl` and `oceantrims.stpl`. On Nginx-only installs, use the active pair in the `nginx/php-fpm/` directory.

In both copies, replace the main `location /` block with the contents of [nginx-location.conf](nginx-location.conf). Keep the SSL, redirect, and Let’s Encrypt includes. Select `oceantrims` under the domain’s **Proxy Template** or **Web Template** setting, depending on your Hestia stack. Run `sudo nginx -t` after saving. Keep external access to port 3100 blocked in the VPS firewall.

## 4. Push from your local checkout

```bash
git remote add production oceantrims@VPS_IP:/home/oceantrims/web/oceantrims.com/repo.git
git push production main
curl -fsS https://oceantrims.com/api/health
```

If the health check fails, run `sudo journalctl -u oceantrims.service -n 80 --no-pager` on the VPS.
