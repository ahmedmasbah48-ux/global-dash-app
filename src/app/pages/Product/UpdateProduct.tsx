import {ChangeEvent, useEffect, useMemo, useRef, useState} from 'react'
import {useFormik} from 'formik'
import {useNavigate} from 'react-router-dom'
import {useCategoriesContext} from '../../context/CategoriesContext'
import {
  decodeHtmlTags,
  encodeHtmlTags,
  slugGenerator,
  getFirstWord,
  removeHtmlTags,
  notify,
} from '@mbs-dev/react-helpers'
import {PMultiImgUrl, apiUrl, productImgUrl, processAndAppendImage} from '../../helpers/Helpers'
import {CategorieProps, ProductProps} from '../../helpers/Props'
import {useParams} from 'react-router-dom'
import {Loading} from '../../components/Loading/Loading'
import {ProductSchema} from '../../helpers/validation/YupSchema'
import {initProduct} from '../../helpers/validation/FormikHelper'
import {useCategoryWeightsContext} from '../../context/CategoryWeightContext'
import CardHeader from '../../components/CardHeader'
import LoadingScreen from '../../components/Loading/LoadingScreen'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'
import ReactEditor, {config} from '@mbs-dev/react-editor'

const UpdateProduct: React.FC = () => {
  const editorConfig = useMemo(() => config(false), [])
  const navigate = useNavigate()

  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingProductData, setIsLoadingProductData] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [imageLoadingStates, setImageLoadingStates] = useState<Record<number, boolean>>({})
  const [latestState, setLatestState] = useState(0)

  const [newImagefile, setNewImageFile] = useState<File | any>(null)
  const [newMultiImage, setNewMultiImage] = useState<File | any>(null)
  const {categories} = useCategoriesContext()
  const [products, setProducts] = useState<ProductProps>()
  const {id} = useParams()
  const [multiImages, setMultiImages] = useState<File[]>([])
  const [disponibiliteState, setDisponibiliteState] = useState(1)
  const [bestsellerState, setBestsellerState] = useState(0)
  const [subCategories, setSubCategories] = useState<CategorieProps[]>([])
  const [howToUse, setHowToUse] = useState('')
  const [composition, setComposition] = useState('')
  const [imageProcessingProgress, setImageProcessingProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const newFileInputRef = useRef<HTMLInputElement>(null)
  const [description, setDescription] = useState('')
  const {apiRequest} = useApiRequest()
  const {categoryWeights} = useCategoryWeightsContext()
  const [checkCategory, setCkeckCategory] = useState('')

  const fetchProductData = async () => {
    try {
      setIsLoadingProductData(true)
      const response = await apiRequest({
        route: `${apiUrl}/products/${id}.json`,
        method: 'GET',
      })

      if (response.status === 200) {
        setValues({
          title: response.data.title,
          subtitle: response.data.subtitle,
          label: response.data.label,
          subdescription: response.data.subdescription,
          categorie: response.data.categorie[0].id,
          subcategorie: response.data.categorie[1] ? response.data.categorie[1].id : '',
          categoryweight: response.data.categoryWeight,
          sellingPrice: response.data.sellingPrice,
          purchasePriceHT: response.data.purchasePriceHT,
          image: response.data.image,
        })

        setProducts(response.data)
        if (response.data.description !== undefined) {
          setDescription(decodeHtmlTags(response.data.description))
        } else {
          setDescription('')
        }

        if (response.data.howToUse !== undefined) {
          setHowToUse(decodeHtmlTags(response.data.howToUse))
        } else {
          setHowToUse('')
        }

        if (response.data.composition !== undefined) {
          setComposition(decodeHtmlTags(response.data.composition))
        } else {
          setComposition('')
        }

        setDisponibiliteState(response.data.disponibilite === 'rupture' ? 0 : 1)
        setBestsellerState(response.data.bestseller === 'enable' ? 1 : 0)
        setLatestState(response.data.latest === 'enable' ? 1 : 0)

        const filteredSubCategories =
          categories.find((category) => category.id === Number(response.data.categorie[0].id))
            ?.subCategory || []
        setSubCategories(filteredSubCategories)
        setIsLoadingProductData(false)
      } else {
        notify.frCustomeErrorNotify()
        setIsLoadingProductData(false)
      }
    } catch {
      notify.frCustomeErrorNotify()
      setIsLoadingProductData(false)
    }
  }

  useEffect(() => {
    fetchProductData()
  }, [])

  const formik = useFormik({
    initialValues: initProduct,
    validationSchema: ProductSchema(categories, subCategories, categoryWeights, checkCategory),
    onSubmit: async (values) => {
      const formData = new FormData()
      setIsLoading(true)

      // ------- Start check Product Slug
      const idP = products?.id

      const slugWithTitle = `${slugGenerator(values.title)}`

      const checkSlug = async () => {
        const checkBySlugResponse = await apiRequest({
          route: `${apiUrl}/check-product-by-sid/${idP}/${slugWithTitle}`,
          method: 'GET',
        })

        if (checkBySlugResponse.status === 200) {
          if (checkBySlugResponse.data.message === 'Found') {
            notify.frCustomeErrorNotify()
          } else {
            formData.append('slug', slugWithTitle)
          }
        } else {
          notify.frCustomeErrorNotify()
          setIsLoading(false)
          return
        }
      }

      await checkSlug()
      // ------- End check Product Slug

      // ------- Start Images Proccesing
      if (newImagefile) {
        setIsProcessing(true)
        setImageProcessingProgress(10)

        const imagefileFieldName = 'newImageFile'
        await processAndAppendImage(newImagefile as File, formData, imagefileFieldName)

        setImageProcessingProgress(20)
      }

      if (files.length > 0) {
        setIsProcessing(true)
        const totalTasks = files.length
        let completedTasks = 0

        const imagePromises = files.map(async (file) => {
          const fieldName = 'productImages[]'
          await processAndAppendImage(file, formData, fieldName)
          completedTasks++

          const newProgressWidth = (completedTasks / totalTasks) * 90 + 10
          setImageProcessingProgress(newProgressWidth)
        })

        await Promise.all(imagePromises)
      } else {
        setImageProcessingProgress(100)
      }
      // ------- End Images Proccesing

      const disponibilite = disponibiliteState === 1 ? 'enstock' : 'rupture'
      const bestseller = bestsellerState === 1 ? 'enable' : 'disable'
      const latest = latestState === 1 ? 'enable' : 'disable'

      formData.append('title', values.title)
      formData.append('subtitle', values.subtitle)
      formData.append('label', values.label)
      formData.append('subdescription', values.subdescription)
      formData.append('description', encodeHtmlTags(description))
      formData.append('composition', encodeHtmlTags(composition))
      formData.append('howToUse', encodeHtmlTags(howToUse))
      formData.append('disponibilite', disponibilite)
      formData.append('bestseller', bestseller)
      formData.append('latest', latest)
      formData.append('subcategorie', values.subcategorie)
      formData.append('sellingPrice', values.sellingPrice)
      formData.append('purchasePriceHT', values.purchasePriceHT ? values.purchasePriceHT : '')
      formData.append('categorie', values.categorie)
      formData.append('categoryweight', values.categoryweight)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/update-product/${id}`,
          method: 'POST',
          data: formData,
        })

        if (response.status === 200) {
          notify.updateNotify('Produit')
          fetchProductData()
          setNewImageFile(null)
          setIsProcessing(false)
          setImageProcessingProgress(0)
          if (newFileInputRef.current) {
            newFileInputRef.current.value = ''
          }
          setFiles([])
          if (fileInputRef.current) {
            fileInputRef.current.value = ''
          }
          setIsLoading(false)
        }
      } catch {
        notify.frCustomeErrorNotify()
        setIsLoading(false)
      }

      navigate('/product/product-list')
    },
  })

  const {touched, errors, values, handleChange, handleBlur, handleSubmit, setValues} = formik

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setNewImageFile(e.target.files[0])
    }
  }

  const handleMultiImageChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (e.target.files && e.target.files[0]) {
      const updatedImages = [...multiImages]
      updatedImages[index] = e.target.files[0]
      setMultiImages(updatedImages)
      setNewMultiImage(e.target.files[0])
    }
  }

  const DeleteImage = async (imageId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/product_images/${imageId}`,
        method: 'DELETE',
      })

      if (response.status === 204) {
        notify.deleteNotify('Image')
        fetchProductData()
      }
    } catch {
      notify.frCustomeErrorNotify()
    }
  }

  const UpdateImage = async (imageId: number, index: number) => {
    try {
      if (multiImages[index] === undefined) {
        notify.errorNotify('Aucune image sélectionnée')
      } else {
        const formData = new FormData()
        setImageLoadingStates((prevState) => ({...prevState, [imageId]: true}))

        const imagefileFieldName = 'newMultiImage'
        await processAndAppendImage(newMultiImage as File, formData, imagefileFieldName)

        const response = await apiRequest({
          route: `${apiUrl}/update-product-images/${imageId}`,
          method: 'POST',
          data: formData,
        })

        if (response.status === 200) {
          setImageLoadingStates((prevState) => ({...prevState, [imageId]: false}))
          notify.updateNotify('Image')
          fetchProductData()
          setNewMultiImage(null)
        }
      }
    } catch {
      notify.frCustomeErrorNotify()
    }
  }

  return (
    <>
      {isLoadingProductData ? (
        <LoadingScreen />
      ) : (
        <>
          <div className='card mb-5 mb-xl-10'>
            <CardHeader target='product' label='Modifier Un Produit' />

            <div id='product' className='collapse show'>
              <form onSubmit={handleSubmit} noValidate className='form'>
                <div className='card-body border-top p-9'>
                  <div className='row mb-6'>
                    <div className='col-lg-6 col-md-6 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                        Nom de produit
                      </label>
                      <input
                        type='text'
                        className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                        placeholder='Nom de produit'
                        name='title'
                        onChange={handleChange}
                        onBlur={handleBlur}
                        value={values.title}
                      />
                      {touched.title && errors.title && (
                        <div className='fv-plugins-message-container'>
                          <div className='fv-help-block'>{errors.title}</div>
                        </div>
                      )}
                    </div>

                    <div className='col-lg-6 col-md-3 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Label</label>

                      <input
                        type='text'
                        className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                        placeholder='Label'
                        name='label'
                        onChange={handleChange}
                        onBlur={handleBlur}
                        value={values.label}
                      />
                      {touched.label && errors.label && (
                        <div className='fv-plugins-message-container'>
                          <div className='fv-help-block'>{errors.label}</div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className='row mb-6'>
                    <div className='col-lg-6 col-md-6 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                        sous titre du produit
                      </label>

                      <textarea
                        className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                        placeholder=' sous titre du produit'
                        name='subtitle'
                        onChange={handleChange}
                        onBlur={handleBlur}
                        value={values.subtitle}
                        rows={5}
                        style={{resize: 'none'}}
                      ></textarea>

                      {touched.subtitle && errors.subtitle && (
                        <div className='fv-plugins-message-container'>
                          <div className='fv-help-block'>{errors.subtitle}</div>
                        </div>
                      )}
                    </div>

                    <div className='col-lg-6 col-md-6 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                        Le sous-description de produit
                      </label>

                      <textarea
                        className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                        placeholder='Le sous-description de produit'
                        value={values.subdescription}
                        rows={5}
                        style={{resize: 'none'}}
                      ></textarea>
                      {formik.touched.subdescription && formik.errors.subdescription && (
                        <div className='fv-plugins-message-container'>
                          <div className='fv-help-block'>{formik.errors.subdescription}</div>
                        </div>
                      )}
                    </div>

                    <div className='col-lg-6'>
                      <div className='row'>
                        <div className='col-lg-6 col-md-4 fv-row'>
                          <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                            Categorie
                          </label>

                          <select
                            name='categorie'
                            className='form-select'
                            onChange={(e) => {
                              handleChange(e)
                              const selectedCategory = e.target.value
                              const filteredSubCategories =
                                categories.find(
                                  (category) => category.id === Number(selectedCategory)
                                )?.subCategory || []
                              setSubCategories(filteredSubCategories)
                              setCkeckCategory(
                                categories.find(
                                  (category) => category.id === Number(selectedCategory)
                                )?.title || ''
                              )
                            }}
                            value={values.categorie}
                            onBlur={handleBlur}
                          >
                            <option value='' disabled>
                              Categorie
                            </option>
                            {categories.map((categorie) => (
                              <option key={categorie.id} value={categorie.id}>
                                {categorie.title}
                              </option>
                            ))}
                          </select>

                          {touched.categorie && errors.categorie && (
                            <div className='fv-plugins-message-container'>
                              <div className='fv-help-block'>{errors.categorie}</div>
                            </div>
                          )}
                        </div>

                        <div className='col-lg-6 col-md-4 fv-row'>
                          <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                            Sous Categorie
                          </label>

                          <select
                            name='subcategorie'
                            className='form-select'
                            onChange={handleChange}
                            value={values.subcategorie}
                            onBlur={handleBlur}
                          >
                            <option value=''>Sous Categorie</option>
                            {subCategories.map((subCategory) => (
                              <option key={subCategory.id} value={subCategory.id}>
                                {subCategory.title}
                              </option>
                            ))}
                          </select>

                          {touched.subcategorie && errors.subcategorie && (
                            <div className='fv-plugins-message-container'>
                              <div className='fv-help-block'>{errors.subcategorie}</div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className='row'>
                        <div className='col-lg-6 col-md-4 fv-row'>
                          <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                            Poid de produit
                          </label>
                          <select
                            disabled={
                              checkCategory === 'Coffrets' || parseInt(values.categorie) !== 1
                                ? true
                                : false
                            }
                            name='categoryweight'
                            className='form-select'
                            onChange={handleChange}
                            onBlur={handleBlur}
                            value={
                              checkCategory === 'Miel' || parseInt(values.categorie) === 1
                                ? values.categoryweight
                                : 'null'
                            }
                          >
                            {checkCategory === 'Miel' || parseInt(values.categorie) === 1 ? (
                              categoryWeights.map((categoryweight: any, index: number) => {
                                return (
                                  <option key={index} value={categoryweight.id}>
                                    {categoryweight.title}
                                  </option>
                                )
                              })
                            ) : (
                              <option value='' disabled></option>
                            )}
                          </select>

                          {touched.categoryweight && errors.categoryweight && (
                            <div className='fv-plugins-message-container'>
                              <div className='fv-help-block'>{errors.categoryweight}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className='row mb-6'>
                    <div className='col-lg-3 col-md-6 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                        Prix de vente
                      </label>
                      <input
                        type='text'
                        disabled={
                          checkCategory === 'Miel' || parseInt(values.categorie) === 1
                            ? true
                            : false
                        }
                        className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                        placeholder='Prix de vente'
                        name='sellingPrice'
                        onChange={handleChange}
                        onBlur={handleBlur}
                        value={
                          checkCategory === 'Miel' || parseInt(values.categorie) === 1
                            ? 0
                            : values.sellingPrice
                        }
                      />
                      {touched.sellingPrice && errors.sellingPrice && (
                        <div className='fv-plugins-message-container'>
                          <div className='fv-help-block'>{errors.sellingPrice}</div>
                        </div>
                      )}
                    </div>

                    <div className='col-lg-3 col-md-6 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                        Prix par kg
                      </label>
                      <input
                        disabled={
                          checkCategory === 'Coffrets' || parseInt(values.categorie) !== 1
                            ? true
                            : false
                        }
                        type='text'
                        className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                        placeholder='Prix par kg'
                        name='purchasePriceHT'
                        onChange={handleChange}
                        onBlur={handleBlur}
                        value={
                          checkCategory === 'Miel' || parseInt(values.categorie) === 1
                            ? values.purchasePriceHT
                            : 0
                        }
                      />
                      {touched.purchasePriceHT && errors.purchasePriceHT && (
                        <div className='fv-plugins-message-container'>
                          <div className='fv-help-block'>{errors.purchasePriceHT}</div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className='row mb-6'>
                    <div className='col-lg-3 col-md-6 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                        Disponibilite
                      </label>
                      <div className='form-check form-check-custom form-check-solid form-check-info'>
                        <input
                          type='radio'
                          name='disponibiliteState'
                          id='enstock'
                          className='form-check-input form-check-disponibilite'
                          checked={disponibiliteState === 1}
                          onChange={() => setDisponibiliteState(1)}
                          onBlur={handleBlur}
                          value={1}
                        />
                        <label htmlFor='enstock' className='fs-5 ms-2 me-4 col-form-label fw-bold'>
                          En Stock
                        </label>

                        <input
                          type='radio'
                          name='disponibiliteState'
                          id='rupture'
                          className='form-check-input form-check-deactive form-check-disponibilite'
                          checked={disponibiliteState === 0}
                          onChange={() => setDisponibiliteState(0)}
                          onBlur={handleBlur}
                          value={0}
                        />
                        <label htmlFor='rupture' className='fs-5 ms-2 col-form-label fw-bold'>
                          Rupture
                        </label>
                      </div>
                    </div>

                    <div className='col-lg-3 col-md-6 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                        Best Seller
                      </label>
                      <div className='form-check form-check-custom form-check-solid form-check-info'>
                        <input
                          type='radio'
                          name='bestsellerState'
                          id='enable'
                          className='form-check-input form-check-disponibilite'
                          checked={bestsellerState === 1}
                          onChange={() => setBestsellerState(1)}
                          onBlur={handleBlur}
                          value={1}
                        />
                        <label htmlFor='enable' className='fs-5 ms-2 me-4 col-form-label fw-bold'>
                          Active
                        </label>

                        <input
                          type='radio'
                          name='bestsellerState'
                          id='disable'
                          className='form-check-input form-check-deactive form-check-disponibilite'
                          checked={bestsellerState === 0}
                          onChange={() => setBestsellerState(0)}
                          onBlur={handleBlur}
                          value={0}
                        />
                        <label htmlFor='disable' className='fs-5 ms-2 col-form-label fw-bold'>
                          Disactive
                        </label>
                      </div>
                    </div>

                    <div className='col-lg-3 col-md-6 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                        Nouveauté
                      </label>
                      <div className='form-check form-check-custom form-check-solid form-check-info'>
                        <input
                          type='radio'
                          name='latestState'
                          id='enablelatest'
                          className='form-check-input form-check-disponibilite'
                          checked={latestState === 1}
                          onChange={() => setLatestState(1)}
                          onBlur={handleBlur}
                          value={1}
                        />
                        <label
                          htmlFor='enablelatest'
                          className='fs-5 ms-2 me-4 col-form-label fw-bold'
                        >
                          Active
                        </label>

                        <input
                          type='radio'
                          name='latestState'
                          id='disablelatest'
                          className='form-check-input form-check-deactive form-check-disponibilite'
                          checked={latestState === 0}
                          onChange={() => setLatestState(0)}
                          onBlur={handleBlur}
                          value={0}
                        />
                        <label htmlFor='disablelatest' className='fs-5 ms-2 col-form-label fw-bold'>
                          Disactive
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className='row mb-6'>
                    <div className='col-lg-12 col-md-12 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                        Description
                      </label>
                      <ReactEditor
                        config={editorConfig}
                        value={description}
                        onChange={(desc: any) => setDescription(desc)}
                      />
                    </div>
                  </div>

                  <div className='row mb-6'>
                    <div className='col-lg-12 col-md-12 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                        Conseils d'Utilisation
                      </label>
                      <ReactEditor
                        config={editorConfig}
                        value={howToUse}
                        onChange={(how: any) => setHowToUse(how)}
                      />
                    </div>
                  </div>

                  <div className='row mb-6'>
                    <div className='col-lg-12 col-md-12 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                        Ingrédients
                      </label>
                      <ReactEditor
                        config={editorConfig}
                        value={composition}
                        onChange={(ingr: any) => setComposition(ingr)}
                      />
                    </div>
                  </div>

                  <div className='row mb-6'></div>

                  <div className='row mb-6'>
                    {/* Images */}

                    <div className='col-lg-4 col-md-4 fv-row'>
                      <label className='col-lg-9 col-md-9 col-form-label fw-bold fs-6'>
                        Autre Images
                      </label>

                      <input
                        ref={fileInputRef}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                          const {files} = e.target
                          if (files) {
                            setFiles(Array.from(files))
                          }
                        }}
                        type='file'
                        name='productImages'
                        accept='.png, .jpg, .jpeg, .webp'
                        className='form-control form-control-lg form-control-solid'
                        multiple
                      />
                    </div>

                    <div className='col-lg-4 col-md-4 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                        Nouveau Image
                      </label>
                      <input
                        ref={newFileInputRef}
                        type='file'
                        name='image'
                        accept='.png, .jpg, .jpeg, .webp'
                        className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                        onChange={handleImageChange}
                      />

                      {newImagefile ? (
                        <div className='d-flex align-items-center position-absolute'>
                          <div className='symbol symbol-70px'>
                            <img
                              src={URL.createObjectURL(newImagefile)}
                              alt=''
                              className='w-100 shadow rounded mt-3'
                              style={{height: '140px'}}
                            />
                          </div>
                        </div>
                      ) : (
                        ''
                      )}
                    </div>
                  </div>

                  <div className='col-lg-4 col-md-4 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                      l'Image Actuelle
                    </label>

                    <div className='d-flex align-items-center'>
                      <div className='symbolsymbol-70px old-image'>
                        <img
                          src={`${productImgUrl}/${values.image}`}
                          className='w-100 shadow rounded'
                          style={{height: '140px'}}
                          alt=''
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className='card-footer d-flex justify-content-between py-6 px-9'>
                  <div className='row w-100'>
                    <div className='col-8 text-start'>
                      {isProcessing ? (
                        <>
                          <h5 className='text-info'>
                            Images processing... {Math.floor(imageProcessingProgress)} %
                          </h5>
                          <div className='processing'>
                            <div
                              className='process'
                              style={{width: `${imageProcessingProgress}%`}}
                            ></div>
                          </div>
                        </>
                      ) : (
                        ''
                      )}
                    </div>
                    <div className='col-4 text-end'>
                      <SubmitButton
                        isLoading={isLoading}
                        buttonLabel='Enregistrer les modifications'
                      />
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {products?.productImages && products?.productImages.length > 0 ? (
            <div className='card mb-5 mb-xl-10'>
              <div
                className='card-header border-0 cursor-pointer'
                role='button'
                data-bs-toggle='collapse'
                data-bs-target='#sub'
                aria-expanded='true'
                aria-controls='sub'
              >
                <div className='card-title m-0'>
                  <h3 className='fw-bolder m-0'>List Des Images</h3>
                </div>
              </div>
              <div id='sub' className='collapse show'>
                <div className='card-body border-top p-9 d-flex justify-content-start flex-wrap'>
                  {products?.productImages.map((item, index) => {
                    return (
                      <div key={item.id}>
                        <div className='img-card shadow rounded mx-2 mb-5'>
                          <div className='edit-parent d-flex justify-content-between'>
                            <div className='delete-img' onClick={() => DeleteImage(item.id)}>
                              <i className='bi bi-trash-fill fs-1 del-icon'></i>
                            </div>

                            <div
                              className='update-img'
                              onClick={() => UpdateImage(item.id, item.id)}
                            >
                              {imageLoadingStates[item.id] ? (
                                <div className='load'>
                                  <Loading />
                                </div>
                              ) : (
                                <i className='bi bi-pen-fill fs-4 update-icon'></i>
                              )}
                            </div>
                          </div>
                          <div className='img-parent w-100'>
                            {multiImages[item.id] ? (
                              <img
                                key={item.id}
                                src={URL.createObjectURL(multiImages[item.id])}
                                alt={`img-${item.id}`}
                                className='w-100 multi-img rounded'
                              />
                            ) : (
                              <img
                                key={item.id}
                                src={`${PMultiImgUrl}/${item.image}`}
                                alt={`img-${item.id}`}
                                className='w-100 multi-img rounded'
                              />
                            )}
                          </div>
                          <div className='action pos-r fixed-bottom d-flex justify-content-center'>
                            <input
                              type='file'
                              name={`multiImage-${item.id}`}
                              accept='.png, .jpg, .jpeg, .webp'
                              className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                              onChange={(e) => handleMultiImageChange(e, item.id)}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          ) : (
            ''
          )}
        </>
      )}
    </>
  )
}

export default UpdateProduct
