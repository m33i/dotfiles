#wsl
#export LD_LIBRARY_PATH="/usr/lib/wsl/lib/:${LD_LIBRARY_PATH}"
#export NUMBA_CUDA_DRIVER="/usr/lib/wsl/lib/libcuda.so.1"

# exports
export PATH="$HOME/.local/bin:$HOME/.opencode/bin:$HOME/Downloads/google-cloud-sdk/bin:/usr/local/cuda/bin:$PATH"
export LD_LIBRARY_PATH=/usr/local/cuda/lib64${LD_LIBRARY_PATH:+:${LD_LIBRARY_PATH}}
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export AIRFLOW_UID=$(id -u)
export BASH_SILENCE_DEPRECATION_WARNING=1  # macOS
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

# prompt
export PS1='\[\e[38;5;219m\]\u@\h\[\e[0m\]:\[\e[38;5;85m\]\w\[\e[0m\]\$ '

# pnpm
export PNPM_HOME='/home/not/.local/share/pnpm'
case ":$PATH:" in
  ":$PNPM_HOME/bin:"*) ;;
  *) export PATH="$PNPM_HOME/bin:$PATH" ;;
esac
# pnpm end
. "$HOME/.cargo/env"
