<?php
/** Plugin Name: TrustGlyph — AI Provenance & Article 50 */
if (!defined('ABSPATH')) exit;
add_action('init', function(){ add_rewrite_rule('^\.well-known/trustglyph\.json$','index.php?trustglyph_manifest=1','top'); });
add_filter('query_vars', function($v){ $v[]='trustglyph_manifest'; return $v; });
add_action('template_redirect', function(){
  if (get_query_var('trustglyph_manifest')) {
    header('Content-Type: application/json');
    echo json_encode(['protocol'=>'TrustGlyph','version'=>'0.1','domain'=>parse_url(home_url(),PHP_URL_HOST),'tier'=>'T1','ai_policy'=>['training_allowed'=>false,'inference_allowed'=>true,'article50_disclosure'=>true]]);
    exit;
  }
});
