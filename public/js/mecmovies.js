function show_hidden_layers()
{  var delay=1500;
	$( ".hidden_layer" ).animate({opacity: 1}, delay );
	
	
}
$( window ).load(function() {
  /* Put footer at the bottom of the page */
		var docHeight = $(window).height();
   var footerHeight = $('#footer').height();
   var footerTop = $('#footer').position().top + footerHeight;

   if (footerTop < docHeight) {
    $('#footer').css('margin-top', (docHeight - footerTop) + 'px');
   }	
	 $('.animation_cotnainer').css('opacity', 1);
	 
});

$(document).ready(function () {
		/* call slide-specific java scripts if it is defined */
		/*load_actions();*/
		if (typeof load_actions != 'undefined' && $.isFunction(load_actions)) {
			load_actions();
		}
		
		/* Crossfade content */
		var delay=1500;
		$('.content_old').css({ opacity: 0 });
		$('.content_new').css({ opacity: 0 });
    $( ".content_old" ).animate({opacity: 1}, delay );
    
		$('div[class="content_new"]').each(function(index,item)
		{		start_time=0.3;
				if($( ".content_old" ).length>0) start_time=1;
				$('html, body').delay(delay*(index+1)).animate({scrollTop: $(item).offset().top}, delay);
				$(item).delay(delay*(index+start_time)*2).animate({opacity: 1}, delay );
        
    
			});
			
		

});

function cycleImages(timeout,time){
      var $active = $('#cycler .active');
			var custom_duration = $active.attr("data-duration");
			if(custom_duration) { duration=parseInt(custom_duration); }
			else {duration=time;}
      var $next = ($active.next().length > 0) ? $active.next() : $('#cycler img:first');
      $next.css('z-index',2);//move the next image up the pile
			//alert(duration);
			$active.fadeOut(duration,function(){//fade out the top image
			$active.css('z-index',1).show().removeClass('active');	//reset the z-index and unhide the image
      $next.css('z-index',3).addClass('active');//make the next image the top one
			if ($('#cycler .active').next().length > 0) setTimeout('cycleImages()',timeout);
      });
    }
		
getQueryParam = function(param) {
    var result =  window.location.search.match(
        new RegExp("(\\?|&)" + param + "(\\[\\])?=([^&]*)")
    );

    return result ? result[3] : false;
};