#wsl
#export LD_LIBRARY_PATH="/usr/lib/wsl/lib/:${LD_LIBRARY_PATH}"
#export NUMBA_CUDA_DRIVER="/usr/lib/wsl/lib/libcuda.so.1"

export PATH="$HOME/.local/bin:$PATH"

export XDG_SESSION_TYPE=x11 #GLFW Wayland
export PATH=/usr/local/cuda/bin${PATH:+:${PATH}}
export LD_LIBRARY_PATH=/usr/local/cuda/lib64${LD_LIBRARY_PATH:+:${LD_LIBRARY_PATH}}

#gcloud autocomplete bash
if [ -f '~/Downloads/google-cloud-sdk/path.bash.inc' ]; then . '~/Downloads/google-cloud-sdk/path.bash.inc'; fi
if [ -f '~/Downloads/google-cloud-sdk/completion.bash.inc' ]; then . '~/Downloads/google-cloud-sdk/completion.bash.inc'; fi

export AIRFLOW_UID=$(id -u)
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64

if [ -f ~/.bashrc ]; then
    source ~/.bashrc
fi
