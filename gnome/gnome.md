### gnome configs

```
## theme and icons
https://github.com/yeyushengfan258/Reversal-gtk-theme ./install.sh -l -t default
https://github.com/vinceliuice/MacTahoe-icon-theme ./install.sh -t default


## tweaks
sudo apt install gnome-shell-extensions (in case is not installed)
sudo apt install gnome-tweaks
cp -r gnome/*@* ~/.local/share/gnome-shell/extensions/

dconf load / < gnome/dconf-backup.ini

## force Xorg (no Wayland), reboot after
sudo cp gnome/custom.conf /etc/gdm3/custom.conf
```