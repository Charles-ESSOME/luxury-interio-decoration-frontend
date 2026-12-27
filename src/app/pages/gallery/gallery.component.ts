import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { GalleryService, GalleryItem } from '../../core/services/gallery.service';

interface DisplayGalleryItem extends GalleryItem {
  safeUrl?: SafeResourceUrl;
}

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.scss']
})
export class GalleryComponent implements OnInit {

  activeFilter: 'all' | 'salon' | 'chambre' | 'decoration' | 'conseils' = 'all';
  allGalleryItems: DisplayGalleryItem[] = [];
  filteredItems: DisplayGalleryItem[] = [];
  isLoading = true;
  previewImage: string | null = null;

  constructor(
    private sanitizer: DomSanitizer,
    private galleryService: GalleryService
  ) {}

  ngOnInit(): void {
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
    this.loadGallery();
  }

  loadGallery() {
    this.isLoading = true;
    this.galleryService.getGalleryItems().subscribe({
      next: (items) => {
        this.allGalleryItems = items.map(item => ({
          ...item,
          safeUrl: item.type === 'iframe' ? this.sanitizer.bypassSecurityTrustResourceUrl(item.url) : undefined
        }));
        this.applyFilter(this.activeFilter);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load gallery', err);
        this.isLoading = false;
      }
    });
  }

  applyFilter(filter: 'all' | 'salon' | 'chambre' | 'decoration' | 'conseils') {
    this.activeFilter = filter;
    if (filter === 'all') {
      this.filteredItems = this.allGalleryItems;
    } else {
      this.filteredItems = this.allGalleryItems.filter(item => item.category === filter);
    }
  }

  openPreview(imageUrl: string) {
    this.previewImage = imageUrl;
    document.body.style.overflow = 'hidden';
  }

  closePreview() {
    this.previewImage = null;
    document.body.style.overflow = '';
  }

}
