import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private Toast = Swal.mixin({
    toast: true,
    position: 'top',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    background: '#1a1a1a', 
    color: '#ffffff',
    width: 'auto',
    padding: '0.4em 0.8em',
    customClass: {
      popup: 'mt-10 rounded-lg border border-primary-500/30 shadow-md text-xs',
      title: 'text-xs font-semibold m-0 leading-tight',
      htmlContainer: 'text-[10px] m-0 leading-tight text-gray-300',
      icon: 'scale-75 my-0'
    },
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer);
      toast.addEventListener('mouseleave', Swal.resumeTimer);
    }
  });

  success(title: string, message?: string) {
    this.Toast.fire({
      icon: 'success',
      title: title,
      text: message,
      iconColor: '#3B5998' // Brand primary color
    });
  }

  error(title: string, message?: string) {
    this.Toast.fire({
      icon: 'error',
      title: title,
      text: message,
    });
  }

  info(title: string, message?: string) {
    this.Toast.fire({
      icon: 'info',
      title: title,
      text: message,
    });
  }
}
