// A. Run on initial load (use a delay for safety)
document.addEventListener('DOMContentLoaded', () => {
   
const product_data = async () => {

    function getScopedProductData() {
        // 1. Identify the scope (Quick View or Main Body)
        // Check for a common Quick View modal container selector
        const quickViewModal = document.querySelector('.quick-buy-modal__content, .product-modal, [data-quick-view-modal]');
        
        // The scope for our selectors will be the modal if it exists, otherwise the main document body.
        const scope = quickViewModal || document;
        
        // Find the product form within the determined scope
        const productForm = scope.querySelector('form[action*="/cart/add"]');
        
        let productHandle = null;
        let selectedVariantId = null;
        
        if (quickViewModal) {
                const product_detail = quickViewModal.parentElement;
                let pro_handle = product_detail.getAttribute('handle');
                productHandle = pro_handle.split("?")[0];
            const variantIdInput = productForm.querySelector('[name="id"][type="hidden"], select[name="id"]');
            selectedVariantId = variantIdInput ? parseInt(variantIdInput.value) : null;
        } else if (scope === document) {
            
            productHandle = window.location.pathname.split('/products')[1];
            productHandle = productHandle.replace("/", "");
            const variantIdInput = document.querySelector('[name="id"][type="hidden"], select[name="id"]');
            selectedVariantId = variantIdInput ? parseInt(variantIdInput.value) : null;
        }


        if (!productHandle || !selectedVariantId) {
            console.warn('Could not reliably retrieve product data.', { productHandle, selectedVariantId });
            return null;
        }

        return { productHandle, selectedVariantId };
    }

    async function fetchAndUpdateProductData(productData) {
        const { productHandle, selectedVariantId } = productData;
        const productUrl = `/products/${productHandle}.js`;

        const response = await fetch(productUrl);
        if (!response.ok) throw new Error(`Failed to fetch product data.`);
        const data = await response.json();
        const currentVariant = data.variants.find(variant => variant.id === selectedVariantId);
        if (currentVariant) {
            const defaultPrice = currentVariant.price / 100;
            const defaultCompareAtPrice = currentVariant.compare_at_price ? currentVariant.compare_at_price / 100 : null;
                       
            return { defaultPrice, defaultCompareAtPrice }; 
        }
        return null;
           
    }
    const productData = getScopedProductData();
    if (productData) {        
        return await fetchAndUpdateProductData(productData); 
    }
}
    // const updateDiscountBadge = async () => {
    //     console.log("discount badge")
    //     const subscription_widget = document.querySelector("recharge-subscription-widget")?.shadowRoot.querySelector(".rc-widget__root");
    //     if ( !subscription_widget ) return;
    //     const root = subscription_widget.querySelector(".rc-selection__root");
    //     const btn_selected = root.querySelector(".rc-purchase-option__subscription");
    //     const one_time = root.querySelector('[part*="rc-purchase-option__onetime"][rc-selected]');
    //     if ( one_time ) {
    //         const price_one = await product_data()
    //         const price_list = document.querySelector('[data-block-type="price"] .price-list');            
    //         let discount_badge = price_list.querySelector('.discount-badge');
    //         if ( price_one?.defaultPrice >= price_one?.defaultCompareAtPrice ) {
    //             const newPriceListHTML = `
    //                     <sale-price class="h4 text-on-sale">
    //                         <span class="sr-only">Sale price</span>$${price_one?.defaultPrice}
    //                     </sale-price>
    //                 `;
    //             price_list.innerHTML = newPriceListHTML;  
                
    //         } else {
    //             let cal_discounte = price_one?.defaultCompareAtPrice - price_one?.defaultPrice;
    //             let amt = cal_discounte / price_one?.defaultCompareAtPrice;
    //             amt = amt*100;
    //             amt = Math.round(amt);
    //             const newPriceListHTML = `
    //                     <sale-price class="h4 text-on-sale">
    //                         <span class="sr-only">Sale price</span>$${price_one?.defaultPrice}
    //                     </sale-price>
    //                     <compare-at-price class="h5 text-subdued line-through">
    //                         <span class="sr-only">Regular price</span>$${price_one?.defaultCompareAtPrice}
    //                     </compare-at-price>
    //                     <span class="discount-badge text-bold">${amt}% Off</span>
    //                 `;
    //             price_list.innerHTML = newPriceListHTML;  
    //         }
              
    //         return;
    //     }


    //     let label = btn_selected.querySelector(".rc-purchase-option__label");
    //     let prices = btn_selected.querySelector(".rc-purchase-option__prices");
    //     let strike_th = prices.querySelector('[part*="rc-purchase-option__discounted-price"]')?.textContent.split(":")[1];
    //     let original = prices.querySelector('[part*="rc-purchase-option__original-price"]')?.textContent;
    //     original = original.trim();
    //     strike_th = strike_th.trim();
    //     let discounted = btn_selected.querySelector(".rc-purchase-option__badge")?.textContent;
    //     discounted = discounted.split(" ")[1];
    //     btn_selected.part.forEach(element => {
            
    //         if ( element == "rc-purchase-option__selected" ) {
    //             console.log("discount badge", original )
    //             const price_list = document.querySelector('[data-block-type="price"] .price-list');            
    //             let discount_badge = price_list.querySelector('.discount-badge');
    //                 const newPriceListHTML = `
    //                     <sale-price class="h4 text-on-sale">
    //                         <span class="sr-only">Sale price</span>${strike_th}
    //                     </sale-price>
    //                     <compare-at-price class="h5 text-subdued line-through">
    //                         <span class="sr-only">Regular price</span>${original}
    //                     </compare-at-price>
    //                     <span class="discount-badge text-bold">${discounted} Off</span>
    //                 `;
    //                 price_list.innerHTML = newPriceListHTML;
                
    //         }
    //     });
    // }
const updateDiscountBadge = async () => {
    
    const widgetElements = document.querySelectorAll("recharge-subscription-widget");
    const len = widgetElements.length;
    // 1. Get ALL potential product containers once outside the loop
    // const allProductContainers = document.querySelectorAll('product-form, .product-block, [data-product-container]'); 
    const allProductContainers = document.querySelectorAll('[data-block-type="price"] .price-list');
    
    // We assume the order of 'widgetElements' and 'allProductContainers' is the same.
    // This is the most common and necessary assumption for this index-based approach to work.

    for (let index = 0; index < len; index++) { 
        const widgetEl = widgetElements[index]; 
        
        let subscription_widget = null; 
    if (widgetEl.shadowRoot) {
        const root = widgetEl.shadowRoot.querySelector(".rc-widget__root");
        if (root) {
            subscription_widget = root;
        }
    }
    
        // If a valid widget root was found for this element, proceed
        if (!subscription_widget) continue; 

        // 🎯 FIX 1: ACCESS THE SPECIFIC CONTAINER USING THE INDEX
        const price_list = allProductContainers[index]; 
        
        
        // Skip if the container for this index doesn't exist
        // if (!productContainer) {
        //     console.warn(`Could not find a product container at index ${index}. Skipping price update.`);
        //     continue;
        // }

        // 🎯 FIX 2: PRICE LIST SEARCH IS NOW CORRECTLY SCOPED
        // 'productContainer' is now a single Element, so .querySelector works.
        // const price_list = productContainer.querySelector('[data-block-type="price"] .price-list');
        // console.log("price_list", price_list)
        if (!price_list) continue;

        const root = subscription_widget.querySelector(".rc-selection__root");
        const btn_selected = root.querySelector(".rc-purchase-option__subscription");
        const one_time = root.querySelector('[part*="rc-purchase-option__onetime"][rc-selected]');
        
        // --- One-Time Selected Logic ---
        if (one_time) {
            const price_one = await product_data()
            
            // let discount_badge = price_list.querySelector('.discount-badge'); // Removed unnecessary line

            if (price_one?.defaultPrice >= price_one?.defaultCompareAtPrice) {
                const newPriceListHTML = `
                    <sale-price class="h4 text-on-sale">
                        <span class="sr-only">Sale price</span>$${price_one?.defaultPrice}
                    </sale-price>
                `;
                price_list.innerHTML = newPriceListHTML;
            } else {
                let cal_discounte = price_one?.defaultCompareAtPrice - price_one?.defaultPrice;
                let amt = cal_discounte / price_one?.defaultCompareAtPrice;
                amt = amt * 100;
                amt = Math.round(amt);
                const newPriceListHTML = `
                    <sale-price class="h4 text-on-sale">
                        <span class="sr-only">Sale price</span>$${price_one?.defaultPrice}
                    </sale-price>
                    <compare-at-price class="h5 text-subdued line-through">
                        <span class="sr-only">Regular price</span>$${price_one?.defaultCompareAtPrice}
                    </compare-at-price>
                    <span class="discount-badge text-bold">${amt}% Off</span>
                `;
                price_list.innerHTML = newPriceListHTML;
            }
            
            continue;
        }

        // --- Subscription selected logic ---
        
        if (!btn_selected) continue;

        let prices = btn_selected.querySelector(".rc-purchase-option__prices");
        
        let strike_th_raw = prices?.querySelector('[part*="rc-purchase-option__discounted-price"]')?.textContent;
        let strike_th = strike_th_raw ? strike_th_raw.split(":")[1]?.trim() : '';

        let original_text = prices?.querySelector('[part*="rc-purchase-option__original-price"]')?.textContent;
        let original = original_text ? original_text.trim() : '';
        
        let discounted_text = btn_selected.querySelector(".rc-purchase-option__badge")?.textContent;
        let discounted = discounted_text ? discounted_text.split(" ")[1] : '';

        if (btn_selected?.part?.contains("rc-purchase-option__selected")) {
            console.log(`Subscription selected for widget index ${index}.`);
            
            const newPriceListHTML = `
                <sale-price class="h4 text-on-sale">
                    <span class="sr-only">Sale price</span>${strike_th}
                </sale-price>
                <compare-at-price class="h5 text-subdued line-through">
                    <span class="sr-only">Regular price</span>${original}
                </compare-at-price>
                <span class="discount-badge text-bold">${discounted} Off</span>
            `;
            price_list.innerHTML = newPriceListHTML;
        }
    }
}
    
    if ( window.location.href.includes("/products")) {
        setTimeout(() => {
            updateDiscountBadge();
        }, 1000);

    }

    document.addEventListener("click", () => {
        
        setTimeout(() => {
            updateDiscountBadge();
        }, 1000);
    })



});

$(document).ready(function(){
	$('a[href^="#"]').on('click',function (e) {
	    e.preventDefault();
	    var target = this.hash;
	    var $target = $(target);
	    $('html, body').stop().animate({
	        'scrollTop': $target.offset().top - 130
	    }, 900, 'swing', function () {
	        // window.location.hash = target;
	    });
	});
});

// Testimonial slider
$(document).ready(function(){
    $('.testimonial__slider').slick({
        slidesToShow: 1,
        slidesToScroll: 1,
        centerMode: true,
        arrows: true,
        dots: true,        
        infinite: true,
        autoplaySpeed: 5000,
        autoplay: true,
        prevArrow: '<div class="slick-arrow slick-prev"><svg xmlns="http://www.w3.org/2000/svg" width="7" height="13" viewBox="0 0 7 13" fill="none"><path d="M0.5 12.5L6.5 6.5L0.5 0.5" stroke="#035C68" stroke-linecap="round" stroke-linejoin="round"/></svg></div>',
        nextArrow: '<div class="slick-arrow slick-next"><svg xmlns="http://www.w3.org/2000/svg" width="7" height="13" viewBox="0 0 7 13" fill="none"><path d="M0.5 12.5L6.5 6.5L0.5 0.5" stroke="#035C68" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'
    });
});